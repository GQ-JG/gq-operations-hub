import {createHash, randomBytes} from 'node:crypto';
import {AppError} from './config.ts';
import type {Provider} from './provider.ts';
import {email, uuid} from './validation.ts';

function requireDelivery(provider: Provider) {
 const transport=provider.cfg.alternateInviteDelivery;
 if (!transport) throw new AppError(503,'ALTERNATE_INVITES_NOT_CONFIGURED','Alternate invitation delivery is not configured for this environment.');
 return transport;
}

function digest(token: string) {
 return createHash('sha256').update(token).digest('hex');
}

type Outcome = {ok:boolean};
const unavailable = () => new AppError(403,'INVALID_LINK','This link is unavailable. Ask your administrator for a new invitation.');

async function delivery(provider: Provider, id:string, primaryId:string|null) {
 return provider.call<Outcome>('/rest/v1/rpc/hub_alternate_invitation_delivery',{
  method:'POST',admin:true,body:{invitation_id:id,primary_auth_id:primaryId},
 });
}

export async function sendAlternateInvitation(provider: Provider, accessToken:string, staffId:string, address:unknown) {
 const transport=requireDelivery(provider);
 const recipient=email(address);
 if (transport.kind==='mailpit' && !recipient.endsWith('.test')) throw new AppError(400,'TEST_EMAIL_REQUIRED','Use a reserved .test email address in development.');
 if (transport.kind==='resend' && recipient.endsWith('.test')) throw new AppError(400,'STAGING_EMAIL_REQUIRED','Use an approved staging inbox.');
 const pending=await provider.rpc<{ok:boolean;id?:string}>('hub_alternate_invitation_prepare',accessToken,{target_id:staffId,recipient});
 if (!pending.ok || !pending.id) throw new AppError(409,'ALTERNATE_INVITE_UNAVAILABLE','Check that the employee is eligible, the address is unused, and no invitation is pending.');
 const token=randomBytes(32).toString('hex');
 const link=new URL('/accept',provider.cfg.origin);
 link.searchParams.set('invitation',pending.id);
 link.hash=new URLSearchParams({type:'alternate',token_hash:token}).toString();
 try {
  const issued=await provider.call<Outcome>('/rest/v1/rpc/hub_alternate_invitation_issue',{
   method:'POST',admin:true,body:{invitation_id:pending.id,recipient,token_digest:digest(token)},
  });
  if (!issued.ok) throw unavailable();
  const subject='Verify your alternate GQ setup invitation';
  const text=`Open ${link} and confirm the address that received this message. GQ will then send the setup link to the primary email address.`;
  const headers:Record<string,string>={'Content-Type':'application/json'};
  if(transport.kind==='resend'){
   headers.Authorization='Bearer '+transport.apiKey;
   headers['Idempotency-Key']='alternate-invitation/'+pending.id;
  }
  const inbox=await provider.transport(transport.kind==='resend'
   ? 'https://api.resend.com/emails' : 'http://127.0.0.1:54324/api/v1/send',{
   method:'POST',headers,
   body:JSON.stringify(transport.kind==='resend'
    ? {from:transport.from,to:[recipient],subject,text}
    : {From:{Email:'invitations@gq.example.test'},To:[{Email:recipient}],Subject:subject,Text:text}),
   redirect:'error',signal:AbortSignal.timeout(12000),
  });
  if (!inbox.ok) throw new Error('Alternate delivery failed');
 } catch {
  await delivery(provider,pending.id,null).catch(()=>{});
  throw new AppError(503,'INVITATION_FAILED','The alternate invitation could not be sent. Check its status before retrying.');
 }
}

export async function verifyAlternateInvitation(provider: Provider, body: Record<string,unknown>) {
 const transport=requireDelivery(provider);
 const id=uuid(body.invitation_id);
 const recipient=email(body.email);
 if (typeof body.token_hash!=='string' || !/^[a-f0-9]{64}$/.test(body.token_hash)) throw unavailable();
 const verified=await provider.call<{ok:boolean;email?:string;primary_auth_id?:string}>('/rest/v1/rpc/hub_alternate_invitation_verify',{
  method:'POST',admin:true,body:{invitation_id:id,recipient,token_digest:digest(body.token_hash)},
 });
 if (!verified.ok || !verified.email || (transport.kind==='mailpit' && !verified.email.endsWith('.test'))
   || (transport.kind==='resend' && verified.email.endsWith('.test'))) throw unavailable();

 const redirectTo=encodeURIComponent(provider.cfg.origin+'/accept?invitation='+id);
 try {
  let primaryId=verified.primary_auth_id;
  if (primaryId) {
   await provider.call('/auth/v1/recover?redirect_to='+redirectTo,{method:'POST',body:{email:verified.email}});
  } else {
   const user=await provider.call<{id:string}>('/auth/v1/invite?redirect_to='+redirectTo,{
    method:'POST',admin:true,body:{email:verified.email},
   });
   primaryId=user.id;
  }
  if (!primaryId || !(await delivery(provider,id,primaryId)).ok) throw unavailable();
 } catch {
  await delivery(provider,id,null).catch(()=>{});
  throw new AppError(503,'INVITATION_FAILED','The primary verification could not be sent. Ask your administrator for a new invitation.');
 }
}
