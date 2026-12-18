import {AppError} from './config.ts';
import type {Config} from './config.ts';
export type Fetcher=typeof fetch;
export type AuthSession={access_token:string;refresh_token:string;expires_in:number;user?:{id:string;email?:string}};
export class Provider {
 readonly cfg:Config;readonly transport:Fetcher;
 constructor(cfg:Config,transport:Fetcher=fetch){this.cfg=cfg;this.transport=transport;}
 async call<T>(path:string,{method='GET',body,token,admin=false}:{method?:string;body?:unknown;token?:string;admin?:boolean}={}):Promise<T>{
  if(admin&&!this.cfg.adminKey)throw new AppError(503,'INVITES_NOT_CONFIGURED');
  const key=admin?this.cfg.adminKey:this.cfg.key;
  const headers:Record<string,string>={'apikey':key,'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  else if(admin&&key.split('.').length===3)headers.Authorization='Bearer '+key;
  let response:Response;
  try{response=await this.transport(this.cfg.url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(12000)});}catch{throw new AppError(503,'SERVICE_UNAVAILABLE');}
  let data:any;try{data=await response.json();}catch{data=null;}
  if(!response.ok){
   if(response.status===429)throw new AppError(429,'RATE_LIMITED','Please wait before trying again.');
   if(path.startsWith('/auth/'))throw new AppError(401,'AUTH_FAILED','The credentials or link could not be verified.');
   if(response.status>=500)throw new AppError(503,'SERVICE_UNAVAILABLE');
   throw new AppError(403,'DENIED','You do not have access to this action.');
  }
  return data as T;
 }
 rpc<T>(name:string,token:string,body:unknown={}){return this.call<T>('/rest/v1/rpc/'+name,{method:'POST',body,token});}
 async user(token:string){if(!token||token.length>16000)throw new AppError(401,'SIGN_IN_REQUIRED');return this.call<{id:string;email:string}>('/auth/v1/user',{token});}
}
