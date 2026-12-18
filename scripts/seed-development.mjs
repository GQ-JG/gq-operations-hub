// Disposable local fixtures only. No permanent/custodian bootstrap or production grants.
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
const service=new URL(process.env.SUPABASE_URL||'http://invalid');
const db=new URL(process.env.SUPABASE_DB_URL||'postgresql://invalid');
const local=u=>['127.0.0.1','localhost','[::1]'].includes(u.hostname);
if(process.env.APP_ENV!=='development'||process.env.GQ_TEST_DATA_ONLY!=='true'||!local(service)||!local(db))throw new Error('Fixture tooling only supports explicitly configured local development.');
const key=process.env.SUPABASE_SECRET_KEY,password=process.env.GQ_TEST_PASSWORD;
if(!key||!password||password.length<14)throw new Error('Supply local Auth administration key and a disposable GQ_TEST_PASSWORD (14+ characters).');
const dbEnv={...process.env,PGHOST:db.hostname,PGPORT:db.port,PGDATABASE:db.pathname.slice(1),PGUSER:decodeURIComponent(db.username),PGPASSWORD:decodeURIComponent(db.password)};
function sql(input){const r=spawnSync('psql',['--no-psqlrc','-v','ON_ERROR_STOP=1'],{input,env:dbEnv,encoding:'utf8'});if(r.status!==0)throw new Error('Local fixture SQL failed; verify psql, connectivity and the identity migration. No credential output is printed.');}
sql('select 1 from public.staff limit 0;');
const scenarios=[['employee','employee',false,true],['admin','employee',true,true],['manager','manager',false,true],['manager-admin','manager',true,true],['outside','employee',false,true],['inactive','employee',false,false],['orphan','employee',false,true]];
const records=[];
for(const [name,role,admin,active] of scenarios){
 const email=`${name}@gq.example.test`;
 const r=await fetch(service.origin+'/auth/v1/admin/users',{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(key.split('.').length===3?{Authorization:'Bearer '+key}:{})},body:JSON.stringify({email,password,email_confirm:true})});
 const result=await r.json();
 if(!r.ok)throw new Error('Create fixture users only in a fresh disposable local database. Existing identities are not overwritten.');
 if(!/^[a-f0-9-]{36}$/i.test(result.id))throw new Error('Unexpected Auth administration response.');
 records.push({name,role,admin,active,email,auth:result.id,staff:randomUUID()});
}
const teamA=randomUUID(),teamB=randomUUID();
let script=`begin; insert into public.teams(id,name) values('${teamA}','Development team A'),('${teamB}','Development team B');\n`;
for(const r of records){if(r.name==='orphan')continue;
 script+=`insert into public.staff(id,email,display_name,department,operational_role,active,registered_at) values('${r.staff}','${r.email}','${r.name} test','Development','${r.role}',${r.active},now());\ninsert into gq_private.identities(staff_id,auth_user_id) values('${r.staff}','${r.auth}');\ninsert into public.staff_private(staff_id) values('${r.staff}');\n`;
 if(r.admin)script+=`insert into gq_private.permissions(staff_id,permission) values('${r.staff}','employees.manage'),('${r.staff}','kb.manage');\n`;
 script+=`insert into gq_private.team_members(staff_id,team_id) values('${r.staff}','${r.name==='outside'?teamB:teamA}');\n`;
 if(r.role==='manager')script+=`insert into gq_private.manager_teams(staff_id,team_id) values('${r.staff}','${teamA}');\n`;
}
script+=`insert into public.kb_articles(title,body,status,company_visible) values('Company test article','Synthetic company-visible content','published',true),('Restricted test article','Synthetic restricted content','published',false);\ncommit;`;
sql(script);
console.log('Created disposable local test profiles: employee, admin, manager, manager-admin, outside, inactive, orphan @gq.example.test. No custodian configured. Use the supplied test password. Reset the disposable local stack to remove fixtures.');
