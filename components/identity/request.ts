'use client';
let refresh:Promise<boolean>|undefined;
export async function identityRequest(url:string,options?:RequestInit){
 let response=await fetch(url,options);
 if(response.status===401){
  refresh??=fetch('/api/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.ok).catch(()=>false).finally(()=>{refresh=undefined;});
  if(await refresh)response=await fetch(url,options);
  else window.location.assign('/login');
 }
 return response;
}
