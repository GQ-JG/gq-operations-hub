import {AppError,config} from './config.ts';
import {Provider} from './provider.ts';
import type {AuthSession} from './provider.ts';
import {actor,requires} from './identity.ts';
import {object,text,email,password,uuid} from './validation.ts';
import {sendAlternateInvitation,verifyAlternateInvitation} from './alternate-invitation.ts';
export type Cookies={get:(name:string)=>string|undefined;set:(name:string,value:string,maxAge:number)=>void};
export type Dependencies={env?:Record<string,string|undefined>;transport?:typeof fetch;now?:()=>number};
const attempts=new Map<string,{count:number;until:number}>();
export async function handle(request:Request,path:string,cookies:Cookies,deps:Dependencies={}):Promise<Response>{
 let auditProvider:Provider|undefined;let auditToken='';
 const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
 try{
  const cfg=config(deps.env);const provider=new Provider(cfg,deps.transport);auditProvider=provider;const now=deps.now?.()??Date.now();
  if(request.method!=='GET'){
   if(request.headers.get('origin')!==cfg.origin)throw new AppError(403,'ORIGIN_DENIED');
   if(!request.headers.get('content-type')?.startsWith('application/json'))throw new AppError(415,'JSON_REQUIRED');
   if(Number(request.headers.get('content-length')||0)>24576)throw new AppError(413,'TOO_LARGE');
  }
  // Local defense in depth. Supabase Auth rate limits are mandatory; distributed app limiting remains a production gate.
  if(path.startsWith('auth/')&&request.method==='POST'){
   const key=path+':'+(request.headers.get('x-vercel-forwarded-for')||'local');
   const slot=attempts.get(key);if(slot&&slot.until>now){if(slot.count>=30)throw new AppError(429,'RATE_LIMITED');slot.count++;}else{if(attempts.size>10000)attempts.clear();attempts.set(key,{count:1,until:now+60000});}
  }
  let body:Record<string,unknown>={};
  if(request.method!=='GET'){
   const raw=await request.text();if(raw.length>24576)throw new AppError(413,'TOO_LARGE');try{body=JSON.parse(raw);}catch{throw new AppError(400,'INVALID_JSON');}
  }
  const token=cookies.get('gq_access')||'';auditToken=token;
  const mutation=async(p:Promise<any>)=>{const r=await p;if(!r?.ok)throw new AppError(403,'DENIED');return r;};
  const setSession=(s:AuthSession)=>{if(!s?.access_token||!s?.refresh_token)throw new AppError(401,'AUTH_FAILED');cookies.set('gq_access',s.access_token,Math.min(s.expires_in||3600,3600));cookies.set('gq_refresh',s.refresh_token,60*60*24*7);};
  const clear=()=>{cookies.set('gq_access','',0);cookies.set('gq_refresh','',0);};
  if(path==='auth/sign-in'&&request.method==='POST'){
   object(body,['email','password']);const addr=email(body.email);const pwd=text(body.password,128);
   const s=await provider.call<AuthSession>('/auth/v1/token?grant_type=password',{method:'POST',body:{email:addr,password:pwd}});
   try{await actor(provider,s.access_token);}catch{await provider.call('/auth/v1/logout?scope=global',{method:'POST',token:s.access_token}).catch(()=>{});throw new AppError(401,'AUTH_FAILED','Unable to sign in with these details.');}
   setSession(s);return json({ok:true});
  }
  if(path==='auth/refresh'&&request.method==='POST'){
   object(body,[]);const refresh=cookies.get('gq_refresh');if(!refresh)throw new AppError(401,'SIGN_IN_REQUIRED');
   try{const s=await provider.call<AuthSession>('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:refresh}});await actor(provider,s.access_token);setSession(s);}catch(e){clear();throw e;}
   return json({ok:true});
  }
  if(path==='auth/sign-out'&&request.method==='POST'){
   object(body,[]);try{if(token){await provider.user(token);await mutation(provider.rpc('hub_revoke_session',token));await provider.call('/auth/v1/logout?scope=local',{method:'POST',token}).catch(()=>{});}}finally{clear();}return json({ok:true});
  }
  if(path==='auth/recover'&&request.method==='POST'){
   object(body,['email']);const addr=email(body.email);
   // Provider replies must not reveal account existence. No staff/account lookup is exposed here.
   await provider.call('/auth/v1/recover?redirect_to='+encodeURIComponent(cfg.origin+'/recover'),{method:'POST',body:{email:addr}}).catch(()=>{});
   return json({message:'If this account is eligible, a recovery email will arrive shortly.'});
  }
  if(path==='auth/verify-alternate-invitation'&&request.method==='POST'){
   object(body,['invitation_id','email','token_hash']);
   await verifyAlternateInvitation(provider,body);
   return json({ok:true});
  }
  if((path==='auth/accept'||path==='auth/reset')&&request.method==='POST'){
   object(body,path==='auth/accept'?['token_hash','type','invitation_id','password']:['token_hash','type','password']);
   const hash=text(body.token_hash,1024);const type=body.type;
   if(type!=='invite'&&type!=='recovery')throw new AppError(400,'INVALID_LINK');
   if(path==='auth/reset'&&type!=='recovery')throw new AppError(400,'INVALID_LINK');
   const pwd=password(body.password);const id=path==='auth/accept'?uuid(body.invitation_id):undefined;
   const s=await provider.call<AuthSession>('/auth/v1/verify',{method:'POST',body:{token_hash:hash,type}});
   try{
    await provider.user(s.access_token);
    if(id){const check=await provider.rpc<{ok:boolean}>('hub_invitation_check',s.access_token,{invitation_id:id});if(!check.ok)throw new AppError(403,'INVALID_LINK');}
    else await actor(provider,s.access_token);
    await provider.call('/auth/v1/user',{method:'PUT',token:s.access_token,body:{password:pwd}});
    if(id){const accepted=await provider.rpc<{ok:boolean}>('hub_accept_invitation',s.access_token,{invitation_id:id});if(!accepted.ok)throw new AppError(403,'INVALID_LINK');setSession(s);}
    else {await mutation(provider.rpc('hub_recovery_completed',s.access_token));await provider.call('/auth/v1/logout?scope=global',{method:'POST',token:s.access_token}).catch(()=>{});clear();}
   }catch{await provider.call('/auth/v1/logout?scope=local',{method:'POST',token:s.access_token}).catch(()=>{});throw new AppError(403,'INVALID_LINK','This link is unavailable. Ask your administrator for a new invitation or recovery email.');}
   return json({ok:true,signInRequired:!id});
  }
  if(path==='auth/sign-up')throw new AppError(404,'NOT_FOUND');
  const person=await actor(provider,token);
  if(path==='me'&&request.method==='GET')return json(person);
  if(path==='people'&&request.method==='GET'){requires(person,'employees.manage');return json(await provider.rpc('hub_people',token));}
  if(path==='people'&&request.method==='POST'){
   requires(person,'employees.manage');object(body,['display_name','email','department']);
   if(!email(body.email).endsWith('.test'))throw new AppError(400,'TEST_EMAIL_REQUIRED','Use a reserved .test email address in development.');
   return json(await mutation(provider.rpc('hub_staff_create',token,{staff_name:text(body.display_name),staff_email:email(body.email),staff_department:body.department?text(body.department):''})),201);
  }
  const match=path.match(/^people\/([a-f0-9-]{36})(?:\/(invite|revoke-invitation|alternate-invitation))?$/i);
  if(match&&request.method==='POST'){
   requires(person,'employees.manage');const id=uuid(match[1]);
   if(!match[2]){object(body,['display_name','department','active']);if(typeof body.active!=='boolean')throw new AppError(400,'INVALID_INPUT');return json(await mutation(provider.rpc('hub_staff_update',token,{staff_id:id,staff_name:text(body.display_name),staff_department:body.department?text(body.department):'',is_active:body.active})));}
   if(match[2]==='alternate-invitation'){
    if(person.operational_role!=='manager')throw new AppError(403,'MANAGER_REQUIRED');
    object(body,['email']);
    await sendAlternateInvitation(provider,token,id,body.email);
    return json({ok:true});
   }
   object(body,[]);
   if(match[2]==='revoke-invitation')return json(await mutation(provider.rpc('hub_invitation_revoke',token,{staff_id:id})));
   if(!cfg.adminKey)throw new AppError(503,'INVITES_NOT_CONFIGURED');
   const pending=await provider.rpc<{ok:boolean;id?:string;email?:string;existing_identity?:boolean}>('hub_invitation_prepare',token,{staff_id:id});
   if(!pending.ok||!pending.id||!pending.email)throw new AppError(403,'DENIED');
   try{
    let uid:string;
    if(pending.existing_identity){await provider.call('/auth/v1/recover?redirect_to='+encodeURIComponent(cfg.origin+'/accept?invitation='+pending.id),{method:'POST',body:{email:pending.email}});uid='';}
    else {const user=await provider.call<{id:string}>('/auth/v1/invite?redirect_to='+encodeURIComponent(cfg.origin+'/accept?invitation='+pending.id),{method:'POST',body:{email:pending.email},admin:true});uid=user.id;}
    const done=await provider.rpc<{ok:boolean}>('hub_invitation_sent',token,{invitation_id:pending.id,expected_auth_id:uid||null});if(!done.ok)throw new AppError(409,'INVITATION_CHANGED');
   }catch{await provider.rpc('hub_invitation_failed',token,{invitation_id:pending.id}).catch(()=>{});throw new AppError(503,'INVITATION_FAILED','The invitation could not be completed. Review its status before retrying.');}
   return json({ok:true});
  }
  if(path==='team'&&request.method==='GET'){
   if(person.operational_role!=='manager')throw new AppError(403,'MANAGER_REQUIRED');return json(await provider.call('/rest/v1/staff_private?select=staff_id,test_note',{token}));
  }
  if(path==='articles'&&request.method==='GET')return json(await provider.call('/rest/v1/kb_articles?select=id,title,body',{token}));
  // Security assignment stays unavailable while custody is unconfigured; no Admin escalation route exists.
  if(path.startsWith('security'))throw new AppError(403,'SECURITY_NOT_CONFIGURED','Security administration is not configured.');
  throw new AppError(404,'NOT_FOUND');
 }catch(error){
  if(auditProvider&&auditToken&&(path.startsWith('people')||path.startsWith('security')||path==='team')&&error instanceof AppError&&[400,403].includes(error.status)){try{await auditProvider.rpc('hub_audit_denial',auditToken,{operation:path.startsWith('people')?'people':path==='team'?'team':'security'});}catch{return json({error:'The request was denied and audit recording is unavailable.',code:'AUDIT_UNAVAILABLE'},503);}}
  if(error instanceof AppError)return json({error:error.message,code:error.code},error.status);return json({error:'Unable to complete this request.',code:'INTERNAL_ERROR'},500);}
}
