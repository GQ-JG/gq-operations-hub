import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

const origin=process.env.APP_ORIGIN!;
const supabase=process.env.SUPABASE_URL!;
const inbox='http://127.0.0.1:54324';
const password=process.env.GQ_TEST_PASSWORD!;

async function auth(email:string) {
 const response=await fetch(supabase+'/auth/v1/token?grant_type=password',{
  method:'POST',headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY!,'Content-Type':'application/json'},
  body:JSON.stringify({email,password}),
 });
 assert.equal(response.status,200);
 return (await response.json()).access_token as string;
}

async function api(path:string,body:object|undefined,token?:string) {
 return fetch(origin+'/api/'+path,{
  method:body===undefined?'GET':'POST',
  headers:{Origin:origin,'Content-Type':'application/json',...(token?{Cookie:'gq_access='+token}:{})},
  body:body===undefined?undefined:JSON.stringify(body),
 });
}

async function invitationFor(recipient:string) {
 for(let attempt=0;attempt<30;attempt++){
  const list=await fetch(inbox+'/api/v1/search?query='+encodeURIComponent('to:'+recipient));
  assert.equal(list.status,200);
  const {messages}=await list.json() as {messages?:{ID:string;To:{Address:string}[]}[]};
  const item=messages?.find(message=>message.To.some(address=>address.Address===recipient));
  if(item){
   const message=await (await fetch(inbox+'/api/v1/message/'+item.ID)).json() as {HTML:string;Text:string};
   const link=(message.HTML||message.Text).match(/https?:\/\/[^\s"<>]+\/accept\?invitation=[^\s"<>]+/);
   if(link)return new URL(link[0].replaceAll('&amp;','&'));
  }
  await new Promise(resolve=>setTimeout(resolve,125));
 }
 assert.fail('The expected test invitation did not arrive');
}

function linkProof(link:URL) {
 const fragment=new URLSearchParams(link.hash.slice(1));
 return {invitation_id:link.searchParams.get('invitation'),token_hash:fragment.get('token_hash')};
}

test('alternate invitation verifies both inboxes and links only the primary identity',async()=>{
 const manager=await auth('manager-admin@gq.example.test');
 const admin=await auth('admin@gq.example.test');
 const suffix=randomUUID();
 const primary=`primary-${suffix}@gq.example.test`;
 const alternate=`alternate-${suffix}@gq.example.test`;
 const create=await api('people',{display_name:'Alternate invitation integration',email:primary,department:'Test'},manager);
 assert.equal(create.status,201);
 const {id}=await create.json();
 const endpoint=`people/${id}/alternate-invitation`;
 assert.equal((await api(endpoint,{email:alternate},admin)).status,403);
 assert.equal((await api(endpoint,{email:'employee@gq.example.test'},manager)).status,409);
 assert.equal((await api(endpoint,{email:alternate},manager)).status,200);
 assert.equal((await api(endpoint,{email:alternate},manager)).status,409);
 const first=linkProof(await invitationFor(alternate));
 const verify='auth/verify-alternate-invitation';
 assert.equal((await api(verify,{...first,email:primary})).status,403);
 assert.equal((await api('auth/accept',{...first,type:'invite',password})).ok,false);
 assert.equal((await api(verify,{...first,email:alternate})).status,200);
 assert.equal((await api(verify,{...first,email:alternate})).status,403);

 const second=await invitationFor(primary);
 assert.equal(second.searchParams.get('invitation'),first.invitation_id);
 const proof=linkProof(second);
 const type=new URLSearchParams(second.hash.slice(1)).get('type');
 const otherEmail=`other-${suffix}@gq.example.test`;
 const otherProfile=await api('people',{display_name:'Other invitation integration',email:otherEmail},manager);
 assert.equal(otherProfile.status,201);
 assert.equal((await api(`people/${(await otherProfile.json()).id}/invite`,{},manager)).status,200);
 const otherProof=linkProof(await invitationFor(otherEmail));
 assert.equal((await api('auth/accept',{...proof,token_hash:otherProof.token_hash,type:'invite',password})).status,403);
 assert.equal((await api('auth/accept',{...proof,type,password})).status,200);
 const primaryAccess=await auth(primary);
 const person=await (await api('me',undefined,primaryAccess)).json();
 assert.equal(person.id,id);
 assert.equal(person.email,primary);
 assert.equal(person.operational_role,'employee');
 assert.deepEqual(person.permissions,[]);
 assert.equal((await api('auth/sign-in',{email:alternate,password})).ok,false);
 const directory=await (await api('people',undefined,manager)).json();
 assert.equal(directory.filter((row:{id:string})=>row.id===id).length,1);
 assert.equal(directory.find((row:{id:string})=>row.id===id).department,'Test');
});

test('revoking an alternate invitation blocks verification',async()=>{
 const manager=await auth('manager-admin@gq.example.test');
 const suffix=randomUUID();
 const primary=`revoked-primary-${suffix}@gq.example.test`;
 const alternate=`revoked-alternate-${suffix}@gq.example.test`;
 const create=await api('people',{display_name:'Revoked alternate invitation integration',email:primary},manager);
 assert.equal(create.status,201);
 const {id}=await create.json();
 assert.equal((await api(`people/${id}/alternate-invitation`,{email:alternate},manager)).status,200);
 const link=await invitationFor(alternate);
 assert.equal((await api(`people/${id}/revoke-invitation`,{},manager)).status,200);
 assert.equal((await api('auth/verify-alternate-invitation',{...linkProof(link),email:alternate})).status,403);
});

test('revocation also blocks the primary setup link after alternate verification',async()=>{
 const manager=await auth('manager-admin@gq.example.test');
 const suffix=randomUUID();
 const primary=`late-revoked-primary-${suffix}@gq.example.test`;
 const alternate=`late-revoked-alternate-${suffix}@gq.example.test`;
 const create=await api('people',{display_name:'Late revocation integration',email:primary},manager);
 assert.equal(create.status,201);
 const {id}=await create.json();
 assert.equal((await api(`people/${id}/alternate-invitation`,{email:alternate},manager)).status,200);
 const first=linkProof(await invitationFor(alternate));
 assert.equal((await api('auth/verify-alternate-invitation',{...first,email:alternate})).status,200);
 const second=await invitationFor(primary);
 assert.equal((await api(`people/${id}/revoke-invitation`,{},manager)).status,200);
 assert.equal((await api('auth/accept',{...linkProof(second),type:'invite',password})).status,403);
});
