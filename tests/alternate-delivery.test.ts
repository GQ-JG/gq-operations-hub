import assert from 'node:assert/strict';
import {test} from 'node:test';
import {AppError, config} from '../lib/server/config.ts';
import {Provider} from '../lib/server/provider.ts';
import {sendAlternateInvitation,verifyAlternateInvitation} from '../lib/server/alternate-invitation.ts';

const id='10000000-0000-4000-8000-000000000002';
const sender='GQ Operations Hub <invitations@notify.gqmgmt.co>';
const apiKey='re_synthetic_test_key';
const local={
 APP_ENV:'development',GQ_TEST_DATA_ONLY:'true',APP_ORIGIN:'http://127.0.0.1:3000',
 SUPABASE_URL:'http://127.0.0.1:54321',SUPABASE_PUBLISHABLE_KEY:'test-public',SUPABASE_SECRET_KEY:'test-admin',
 GQ_ALTERNATE_INVITE_STAGING_ENABLED:'true',GQ_ALTERNATE_INVITE_FROM:sender,RESEND_API_KEY:apiKey,
};
const staging={
 ...local,APP_ENV:'staging',APP_ORIGIN:'https://app.example.com',SUPABASE_URL:'https://auth.example.com',
 GQ_STAGING_AUTHORIZED:'true',
};

function fixture(env:Record<string,string>=staging,{providerStatus=200,approved=true,networkError=false}={}) {
 const calls:{url:string;headers:Headers;body:Record<string,unknown>;redirect?:RequestRedirect}[]=[];
 const provider=new Provider(config(env),async(input,init)=>{
  const url=String(input);
  calls.push({url,headers:new Headers(init?.headers),body:JSON.parse(String(init?.body)),redirect:init?.redirect});
  if(url.endsWith('/hub_alternate_invitation_prepare')) return Response.json({ok:approved,id});
  if(url.endsWith('/hub_alternate_invitation_issue')||url.endsWith('/hub_alternate_invitation_delivery')) return Response.json({ok:true});
  if(networkError) throw new Error(apiKey);
  return Response.json({error:apiKey},{status:providerStatus});
 });
 return {calls,provider};
}

test('development sends .test invitations through Mailpit without the Resend key',async()=>{
 const {provider,calls}=fixture(local);
 await sendAlternateInvitation(provider,'actor',id,'alternate@example.test');
 const mail=calls.at(-1)!;
 assert.equal(mail.url,'http://127.0.0.1:54324/api/v1/send');
 assert.equal(mail.headers.has('authorization'),false);
 assert.deepEqual(mail.body.To,[{Email:'alternate@example.test'}]);
 await assert.rejects(sendAlternateInvitation(provider,'actor',id,'alternate@example.com'),{code:'TEST_EMAIL_REQUIRED'});
 assert.equal(calls.length,3);
});

test('authorized staging sends through Resend with the verified sender and invitation-scoped idempotency',async()=>{
 const {provider,calls}=fixture();
 await sendAlternateInvitation(provider,'actor',id,'alternate@example.com');
 const [prepare,issue,mail]=calls;
 assert.deepEqual(prepare.body,{target_id:id,recipient:'alternate@example.com'});
 assert.match(String(issue.body.token_digest),/^[a-f0-9]{64}$/);
 assert.equal(mail.url,'https://api.resend.com/emails');
 assert.equal(mail.redirect,'error');
 assert.equal(mail.headers.get('authorization'),'Bearer '+apiKey);
 assert.equal(mail.headers.get('idempotency-key'),'alternate-invitation/'+id);
 assert.equal(mail.body.from,sender);
 assert.deepEqual(mail.body.to,['alternate@example.com']);
 assert.ok(calls.slice(0,-1).every(call=>!JSON.stringify([...call.headers]).includes(apiKey)));
});

test('staging requires both authorization and delivery opt-in plus matching sender and credentials',async()=>{
 assert.throws(()=>config({...staging,GQ_STAGING_AUTHORIZED:'false'}),{code:'STAGING_NOT_AUTHORIZED'});
 assert.throws(()=>config({...staging,APP_ENV:'production'}),{code:'DEVELOPMENT_ONLY'});
 for(const override of [
  {GQ_ALTERNATE_INVITE_STAGING_ENABLED:'false'},{RESEND_API_KEY:''},
  {GQ_ALTERNATE_INVITE_FROM:'Unapproved <someone@example.com>'},{APP_ORIGIN:local.APP_ORIGIN},
  {SUPABASE_URL:local.SUPABASE_URL},{SUPABASE_SECRET_KEY:''},
 ]){
  const {provider,calls}=fixture({...staging,...override});
  await assert.rejects(sendAlternateInvitation(provider,'actor',id,'alternate@example.com'),{code:'ALTERNATE_INVITES_NOT_CONFIGURED'});
  await assert.rejects(verifyAlternateInvitation(provider,{}),{code:'ALTERNATE_INVITES_NOT_CONFIGURED'});
  assert.equal(calls.length,0);
 }
});

test('staging blocks real delivery when the database rejects invitation preparation',async()=>{
 const {provider,calls}=fixture(staging,{approved:false});
 await assert.rejects(sendAlternateInvitation(provider,'actor',id,'alternate@example.com'),{code:'ALTERNATE_INVITE_UNAVAILABLE'});
 assert.equal(calls.length,1);
 assert.ok(calls[0].url.endsWith('/hub_alternate_invitation_prepare'));
});

test('Resend HTTP and network failures fail the invitation without exposing provider details',async()=>{
 for(const scenario of [{providerStatus:429},{providerStatus:503},{networkError:true}]){
  const {provider,calls}=fixture(staging,scenario);
  await assert.rejects(sendAlternateInvitation(provider,'actor',id,'alternate@example.com'),error=>
   error instanceof AppError && error.code==='INVITATION_FAILED' && !error.message.includes(apiKey),
  );
  assert.ok(calls.at(-1)?.url.endsWith('/hub_alternate_invitation_delivery'));
  assert.deepEqual(calls.at(-1)?.body,{invitation_id:id,primary_auth_id:null});
 }
});
