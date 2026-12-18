if(typeof window!=='undefined')throw new Error('Server-only configuration.');
export class AppError extends Error { status:number;code:string;constructor(status:number,code:string,message='Unable to complete this request.') {super(message);this.status=status;this.code=code;} }
export const ALTERNATE_INVITE_SENDER='GQ Operations Hub <invitations@notify.gqmgmt.co>';
export type AlternateInviteDelivery={kind:'mailpit'}|{kind:'resend';apiKey:string;from:string};
export type Config={origin:string;url:string;key:string;adminKey:string;environment:'development'|'staging';secure:boolean;alternateInviteDelivery:AlternateInviteDelivery|null};
export function config(env:Record<string,string|undefined>=process.env):Config {
 const environment=env.APP_ENV;
 if(environment!=='development'&&environment!=='staging') throw new AppError(503,'DEVELOPMENT_ONLY','Development authentication is not configured.');
 if(env.GQ_TEST_DATA_ONLY!=='true') throw new AppError(503,'TEST_DATA_REQUIRED','Test-data confirmation is required.');
 let origin:URL,url:URL;
 try{origin=new URL(env.APP_ORIGIN||'');url=new URL(env.SUPABASE_URL||'');}catch{throw new AppError(503,'NOT_CONFIGURED','Development services are not configured.');}
 const local=(u:URL)=>['127.0.0.1','localhost','[::1]'].includes(u.hostname);
 if(environment==='development'&&(!local(origin)||!local(url)))throw new AppError(503,'LOCAL_DEVELOPMENT_REQUIRED');
 if(environment==='staging'&&env.GQ_STAGING_AUTHORIZED!=='true')throw new AppError(503,'STAGING_NOT_AUTHORIZED');
 if(origin.pathname!=='/'||origin.search||origin.hash||origin.username||origin.password||url.pathname!=='/'||url.search||url.hash||url.username||url.password)throw new AppError(503,'INVALID_CONFIG');
 if(!['http:','https:'].includes(origin.protocol)||!['http:','https:'].includes(url.protocol))throw new AppError(503,'INVALID_CONFIG');
 if((origin.protocol!=='https:'&&!local(origin))||(url.protocol!=='https:'&&!local(url)))throw new AppError(503,'HTTPS_REQUIRED');
 if(!env.SUPABASE_PUBLISHABLE_KEY)throw new AppError(503,'NOT_CONFIGURED');
 const adminKey=env.SUPABASE_SECRET_KEY||'';
 let alternateInviteDelivery:AlternateInviteDelivery|null=null;
 if(adminKey && environment==='development') alternateInviteDelivery={kind:'mailpit'};
 if(adminKey && environment==='staging' && env.GQ_ALTERNATE_INVITE_STAGING_ENABLED==='true'
   && origin.protocol==='https:' && url.protocol==='https:' && !local(origin) && !local(url)
   && env.GQ_ALTERNATE_INVITE_FROM===ALTERNATE_INVITE_SENDER && env.RESEND_API_KEY?.trim()){
  alternateInviteDelivery={kind:'resend',apiKey:env.RESEND_API_KEY.trim(),from:ALTERNATE_INVITE_SENDER};
 }
 return {origin:origin.origin,url:url.origin,key:env.SUPABASE_PUBLISHABLE_KEY,adminKey,environment,secure:origin.protocol==='https:',alternateInviteDelivery};
}
