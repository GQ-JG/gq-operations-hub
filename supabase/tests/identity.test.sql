-- Actual PostgreSQL/pgTAP tests; transaction rolls back every synthetic row.
-- Run with `supabase test db` against the disposable local stack.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id,email,email_confirmed_at) values('2d6c0348-cd59-43f2-b577-c530562f6f42','employee@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('2ecb0d88-f9d0-4424-ae1d-b0fc66f904ef','2d6c0348-cd59-43f2-b577-c530562f6f42',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('2d6c0348-cd59-43f2-b577-c530562f6f42','employee@sql.example.test','Synthetic employee','employee',true,now());
insert into gq_private.identities(staff_id,auth_user_id) values('2d6c0348-cd59-43f2-b577-c530562f6f42','2d6c0348-cd59-43f2-b577-c530562f6f42');
insert into public.staff_private(staff_id) values('2d6c0348-cd59-43f2-b577-c530562f6f42');
insert into auth.users(id,email,email_confirmed_at) values('d471f495-c31b-41a8-afb6-f5048b2f8508','admin@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('6ce3256f-581d-44f0-8c2c-74c88c5887b0','d471f495-c31b-41a8-afb6-f5048b2f8508',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('d471f495-c31b-41a8-afb6-f5048b2f8508','admin@sql.example.test','Synthetic admin','employee',true,now());
insert into gq_private.identities(staff_id,auth_user_id) values('d471f495-c31b-41a8-afb6-f5048b2f8508','d471f495-c31b-41a8-afb6-f5048b2f8508');
insert into public.staff_private(staff_id) values('d471f495-c31b-41a8-afb6-f5048b2f8508');
insert into auth.users(id,email,email_confirmed_at) values('c9fdf254-3077-4741-973f-c001210e8016','manager@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('f6047adf-61af-44be-ac5d-4807c7f2af9f','c9fdf254-3077-4741-973f-c001210e8016',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('c9fdf254-3077-4741-973f-c001210e8016','manager@sql.example.test','Synthetic manager','manager',true,now());
insert into gq_private.identities(staff_id,auth_user_id) values('c9fdf254-3077-4741-973f-c001210e8016','c9fdf254-3077-4741-973f-c001210e8016');
insert into public.staff_private(staff_id) values('c9fdf254-3077-4741-973f-c001210e8016');
insert into auth.users(id,email,email_confirmed_at) values('b055623b-7e22-4d44-85a1-750c1c34eca2','manageradmin@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('879c6af1-1623-428e-97cb-df49d1750842','b055623b-7e22-4d44-85a1-750c1c34eca2',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('b055623b-7e22-4d44-85a1-750c1c34eca2','manageradmin@sql.example.test','Synthetic manageradmin','manager',true,now());
insert into gq_private.identities(staff_id,auth_user_id) values('b055623b-7e22-4d44-85a1-750c1c34eca2','b055623b-7e22-4d44-85a1-750c1c34eca2');
insert into public.staff_private(staff_id) values('b055623b-7e22-4d44-85a1-750c1c34eca2');
insert into auth.users(id,email,email_confirmed_at) values('d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7','outside@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('f7ac2c19-df40-41c6-9b19-471b3f678e4a','d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7','outside@sql.example.test','Synthetic outside','employee',true,now());
insert into gq_private.identities(staff_id,auth_user_id) values('d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7','d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7');
insert into public.staff_private(staff_id) values('d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7');
insert into auth.users(id,email,email_confirmed_at) values('f53ad752-d679-4113-8041-7596e2059216','inactive@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('a2c1e901-3979-4557-9b0a-2e10cb80399a','f53ad752-d679-4113-8041-7596e2059216',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('f53ad752-d679-4113-8041-7596e2059216','inactive@sql.example.test','Synthetic inactive','employee',false,now());
insert into gq_private.identities(staff_id,auth_user_id) values('f53ad752-d679-4113-8041-7596e2059216','f53ad752-d679-4113-8041-7596e2059216');
insert into public.staff_private(staff_id) values('f53ad752-d679-4113-8041-7596e2059216');
insert into auth.users(id,email,email_confirmed_at) values('3b759448-6515-4c05-9840-e2b716816cd9','pending@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('f52aede1-a3f2-4254-b288-e8a33e7fa5e0','3b759448-6515-4c05-9840-e2b716816cd9',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('3b759448-6515-4c05-9840-e2b716816cd9','pending@sql.example.test','Synthetic pending','employee',true,null);
insert into gq_private.identities(staff_id,auth_user_id) values('3b759448-6515-4c05-9840-e2b716816cd9',null);
insert into public.staff_private(staff_id) values('3b759448-6515-4c05-9840-e2b716816cd9');
insert into auth.users(id,email,email_confirmed_at) values('22e25f10-7ed6-4f0a-a84f-0839c9b733d0','expired@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('f46ce0af-f6ba-452c-a4c0-b9a3aef3f1e7','22e25f10-7ed6-4f0a-a84f-0839c9b733d0',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('22e25f10-7ed6-4f0a-a84f-0839c9b733d0','expired@sql.example.test','Synthetic expired','employee',true,null);
insert into gq_private.identities(staff_id,auth_user_id) values('22e25f10-7ed6-4f0a-a84f-0839c9b733d0',null);
insert into public.staff_private(staff_id) values('22e25f10-7ed6-4f0a-a84f-0839c9b733d0');
insert into auth.users(id,email,email_confirmed_at) values('acda3c94-453b-4164-92fd-65873c642605','revoked@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('5a268527-b6fb-48bb-b6da-6de7c932d3cd','acda3c94-453b-4164-92fd-65873c642605',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('acda3c94-453b-4164-92fd-65873c642605','revoked@sql.example.test','Synthetic revoked','employee',true,null);
insert into gq_private.identities(staff_id,auth_user_id) values('acda3c94-453b-4164-92fd-65873c642605',null);
insert into public.staff_private(staff_id) values('acda3c94-453b-4164-92fd-65873c642605');
insert into auth.users(id,email,email_confirmed_at) values('f42f9b2c-27f6-4651-abbe-d5df3951f241','used@sql.example.test',now());
insert into auth.sessions(id,user_id,created_at,updated_at) values('33d82052-f789-4656-a949-1d5b84bba0e7','f42f9b2c-27f6-4651-abbe-d5df3951f241',now()-interval '5 minutes',now());
insert into public.staff(id,email,display_name,operational_role,active,registered_at) values('f42f9b2c-27f6-4651-abbe-d5df3951f241','used@sql.example.test','Synthetic used','employee',true,null);
insert into gq_private.identities(staff_id,auth_user_id) values('f42f9b2c-27f6-4651-abbe-d5df3951f241',null);
insert into public.staff_private(staff_id) values('f42f9b2c-27f6-4651-abbe-d5df3951f241');
insert into gq_private.permissions(staff_id,permission) values('d471f495-c31b-41a8-afb6-f5048b2f8508','employees.manage'),('d471f495-c31b-41a8-afb6-f5048b2f8508','kb.manage');
insert into gq_private.permissions(staff_id,permission) values('b055623b-7e22-4d44-85a1-750c1c34eca2','employees.manage'),('b055623b-7e22-4d44-85a1-750c1c34eca2','kb.manage');
insert into public.teams(id,name) values('6b7529ff-c5cb-41da-8670-a4773c617cf0','Team A'),('11807efb-59c7-4fa1-b280-8dd6987156d0','Team B');
insert into gq_private.team_members(staff_id,team_id) values('2d6c0348-cd59-43f2-b577-c530562f6f42','6b7529ff-c5cb-41da-8670-a4773c617cf0');
insert into gq_private.team_members(staff_id,team_id) values('d471f495-c31b-41a8-afb6-f5048b2f8508','6b7529ff-c5cb-41da-8670-a4773c617cf0');
insert into gq_private.team_members(staff_id,team_id) values('c9fdf254-3077-4741-973f-c001210e8016','6b7529ff-c5cb-41da-8670-a4773c617cf0');
insert into gq_private.team_members(staff_id,team_id) values('b055623b-7e22-4d44-85a1-750c1c34eca2','6b7529ff-c5cb-41da-8670-a4773c617cf0');
insert into gq_private.team_members(staff_id,team_id) values('d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7','11807efb-59c7-4fa1-b280-8dd6987156d0');
insert into gq_private.manager_teams(staff_id,team_id) values('c9fdf254-3077-4741-973f-c001210e8016','6b7529ff-c5cb-41da-8670-a4773c617cf0');
insert into gq_private.manager_teams(staff_id,team_id) values('b055623b-7e22-4d44-85a1-750c1c34eca2','6b7529ff-c5cb-41da-8670-a4773c617cf0');
insert into public.kb_articles(title,body,status,company_visible) values('Company','Synthetic','published',true),('Restricted','Synthetic','published',false),('Draft','Synthetic','draft',true);
insert into gq_private.invitations(id,staff_id,expected_auth_id,status,expires_at,created_by) values('bf0864f0-b72a-4971-b810-8e04f24c4770','3b759448-6515-4c05-9840-e2b716816cd9','3b759448-6515-4c05-9840-e2b716816cd9','sent',now()+interval '1 hour','d471f495-c31b-41a8-afb6-f5048b2f8508');
insert into gq_private.invitations(id,staff_id,expected_auth_id,status,expires_at,created_by) values('072d4f3b-76cd-40d0-8f80-82c1605b47a6','22e25f10-7ed6-4f0a-a84f-0839c9b733d0','22e25f10-7ed6-4f0a-a84f-0839c9b733d0','sent',now()-interval '1 minute','d471f495-c31b-41a8-afb6-f5048b2f8508');
insert into gq_private.invitations(id,staff_id,expected_auth_id,status,expires_at,created_by) values('d69e8e37-f952-4cdb-814f-42fc670ff85c','acda3c94-453b-4164-92fd-65873c642605','acda3c94-453b-4164-92fd-65873c642605','revoked',now()+interval '1 hour','d471f495-c31b-41a8-afb6-f5048b2f8508');
insert into gq_private.invitations(id,staff_id,expected_auth_id,status,expires_at,created_by) values('58701e7e-a78e-423a-8123-35eb158eff9c','f42f9b2c-27f6-4651-abbe-d5df3951f241','f42f9b2c-27f6-4651-abbe-d5df3951f241','accepted',now()+interval '1 hour','d471f495-c31b-41a8-afb6-f5048b2f8508');
set local role anon;select throws_ok('select * from public.staff','42501',null,'Anon cannot read Staff');reset role;
reset role; select set_config('request.jwt.claims','{"sub":"2d6c0348-cd59-43f2-b577-c530562f6f42","role":"authenticated","session_id":"2ecb0d88-f9d0-4424-ae1d-b0fc66f904ef","aal":"aal1"}',true);set local role authenticated;
select is((select count(*)::int from public.staff),1,'Employee sees own basic profile only');
select is((select count(*)::int from public.staff_private),1,'Employee sees own protected data only');
select throws_ok($$update public.staff set operational_role='manager'$$,'42501',null,'Employee cannot change own role');
select throws_ok($$insert into gq_private.permissions(staff_id,permission) values(auth.uid(),'employees.manage')$$,'42501',null,'Employee cannot self-grant Admin');
select is((public.hub_staff_create('Forbidden','forbidden@example.test','')->>'ok')::boolean,false,'Employee cannot create profiles through direct RPC');
select is((select count(*)::int from public.kb_articles),1,'Only published company article readable');
reset role; select set_config('request.jwt.claims','{"sub":"d471f495-c31b-41a8-afb6-f5048b2f8508","role":"authenticated","session_id":"6ce3256f-581d-44f0-8c2c-74c88c5887b0","aal":"aal1"}',true);set local role authenticated;
select is((select count(*)::int from public.staff_private),1,'Admin does not inherit Manager scope');
select is((public.hub_staff_create('Allowed','allowed@example.test','Test')->>'ok')::boolean,true,'Admin can create basic Employee');
select is((select operational_role from public.staff where email='allowed@example.test'),'employee','Create defaults to Employee');
select throws_ok($$update public.staff set operational_role='manager'$$,'42501',null,'Admin cannot assign Manager by direct write');
select throws_ok($$insert into gq_private.permissions(staff_id,permission) values(auth.uid(),'system.configure')$$,'42501',null,'Admin cannot grant security permissions');
select is((select count(*)::int from public.kb_articles),1,'kb.manage does not reveal restricted content');
select is((public.hub_staff_update('c9fdf254-3077-4741-973f-c001210e8016','Changed','',false)->>'ok')::boolean,false,'Admin cannot deactivate privileged Manager account');
reset role; select set_config('request.jwt.claims','{"sub":"c9fdf254-3077-4741-973f-c001210e8016","role":"authenticated","session_id":"f6047adf-61af-44be-ac5d-4807c7f2af9f","aal":"aal1"}',true);set local role authenticated;
select is((select count(*)::int from public.staff_private),4,'Manager sees only assigned Team A');
select is((select count(*)::int from public.staff_private where staff_id='d2fc3e65-bf03-4ad2-a0a3-fd4a7b1604f7'),0,'Manager cannot read unassigned team');
reset role; select set_config('request.jwt.claims','{"sub":"b055623b-7e22-4d44-85a1-750c1c34eca2","role":"authenticated","session_id":"879c6af1-1623-428e-97cb-df49d1750842","aal":"aal1"}',true);set local role authenticated;
select is((select count(*)::int from public.staff_private),4,'Manager Admin retains Manager team scope');
select is((public.hub_staff_create('Combined','combined@example.test','')->>'ok')::boolean,true,'Manager Admin retains explicit profile permission');
reset role; select set_config('request.jwt.claims','{"sub":"f53ad752-d679-4113-8041-7596e2059216","role":"authenticated","session_id":"a2c1e901-3979-4557-9b0a-2e10cb80399a","aal":"aal1"}',true);set local role authenticated;
select is(public.hub_actor(),null::jsonb,'Inactive identity has no Hub actor');select is((select count(*)::int from public.staff),0,'Inactive JWT cannot read Staff through RLS');
reset role; select set_config('request.jwt.claims','{"sub":"22e25f10-7ed6-4f0a-a84f-0839c9b733d0","role":"authenticated","session_id":"f46ce0af-f6ba-452c-a4c0-b9a3aef3f1e7","aal":"aal1"}',true);set local role authenticated;
select is((public.hub_accept_invitation('072d4f3b-76cd-40d0-8f80-82c1605b47a6')->>'ok')::boolean,false,'expired invitation denied');
reset role; select set_config('request.jwt.claims','{"sub":"acda3c94-453b-4164-92fd-65873c642605","role":"authenticated","session_id":"5a268527-b6fb-48bb-b6da-6de7c932d3cd","aal":"aal1"}',true);set local role authenticated;
select is((public.hub_accept_invitation('d69e8e37-f952-4cdb-814f-42fc670ff85c')->>'ok')::boolean,false,'revoked invitation denied');
reset role; select set_config('request.jwt.claims','{"sub":"f42f9b2c-27f6-4651-abbe-d5df3951f241","role":"authenticated","session_id":"33d82052-f789-4656-a949-1d5b84bba0e7","aal":"aal1"}',true);set local role authenticated;
select is((public.hub_accept_invitation('58701e7e-a78e-423a-8123-35eb158eff9c')->>'ok')::boolean,false,'used invitation denied');
reset role; select set_config('request.jwt.claims','{"sub":"3b759448-6515-4c05-9840-e2b716816cd9","role":"authenticated","session_id":"f52aede1-a3f2-4254-b288-e8a33e7fa5e0","aal":"aal1"}',true);set local role authenticated;
select is((public.hub_accept_invitation('bf0864f0-b72a-4971-b810-8e04f24c4770')->>'ok')::boolean,true,'Valid invitation accepted');
select is((public.hub_accept_invitation('bf0864f0-b72a-4971-b810-8e04f24c4770')->>'ok')::boolean,false,'Invitation cannot be reused');
select is((public.hub_actor()->>'operational_role'),'employee','Acceptance cannot elevate role');
reset role; select set_config('request.jwt.claims','{"sub":"d471f495-c31b-41a8-afb6-f5048b2f8508","role":"authenticated","session_id":"6ce3256f-581d-44f0-8c2c-74c88c5887b0","aal":"aal1"}',true);set local role authenticated;
select is((public.hub_staff_update('2d6c0348-cd59-43f2-b577-c530562f6f42','Synthetic employee','',false)->>'ok')::boolean,true,'Admin deactivates ordinary Employee');
reset role; select set_config('request.jwt.claims','{"sub":"2d6c0348-cd59-43f2-b577-c530562f6f42","role":"authenticated","session_id":"2ecb0d88-f9d0-4424-ae1d-b0fc66f904ef","aal":"aal1"}',true);set local role authenticated;
select is(public.hub_actor(),null::jsonb,'Old JWT denied immediately after deactivation');
reset role; select set_config('request.jwt.claims','{"sub":"d471f495-c31b-41a8-afb6-f5048b2f8508","role":"authenticated","session_id":"6ce3256f-581d-44f0-8c2c-74c88c5887b0","aal":"aal1"}',true);set local role authenticated;
select is((public.hub_staff_update('2d6c0348-cd59-43f2-b577-c530562f6f42','Synthetic employee','',true)->>'ok')::boolean,true,'Admin reactivates ordinary Employee');
reset role; select set_config('request.jwt.claims','{"sub":"2d6c0348-cd59-43f2-b577-c530562f6f42","role":"authenticated","session_id":"2ecb0d88-f9d0-4424-ae1d-b0fc66f904ef","aal":"aal1"}',true);set local role authenticated;
select is(public.hub_actor(),null::jsonb,'Reactivation does not revive revoked sessions');
reset role;select ok((select count(*)>0 from gq_private.audit_events where outcome='denied'),'Denied RPC events survive committed denial results');
select ok((select not security_enabled from gq_private.settings),'Security administration remains disabled');
select is((select count(*)::int from gq_private.custodians),0,'No permanent custodian fixture');
-- Reuse a synthetic invitation to exercise the actual revoke transition.
update gq_private.invitations set expires_at=now()+interval '1 hour'
where id='072d4f3b-76cd-40d0-8f80-82c1605b47a6';
select set_config('request.jwt.claims','{"sub":"22e25f10-7ed6-4f0a-a84f-0839c9b733d0","role":"authenticated","session_id":"f46ce0af-f6ba-452c-a4c0-b9a3aef3f1e7","aal":"aal1"}',true);
set local role authenticated;
select is(public.hub_invitation_check('072d4f3b-76cd-40d0-8f80-82c1605b47a6')->>'ok','true','Pending invitation is initially usable');
reset role;
select set_config('request.jwt.claims','{"sub":"d471f495-c31b-41a8-afb6-f5048b2f8508","role":"authenticated","session_id":"6ce3256f-581d-44f0-8c2c-74c88c5887b0","aal":"aal1"}',true);
set local role authenticated;
select is(public.hub_invitation_revoke('22e25f10-7ed6-4f0a-a84f-0839c9b733d0')->>'ok','true','Admin can revoke an outstanding invitation');
select is((select entry->>'invitation_status' from jsonb_array_elements(public.hub_people()) entry
where entry->>'id'='22e25f10-7ed6-4f0a-a84f-0839c9b733d0'),'revoked','Directory reports revoked invitation');
reset role;
select ok((select exists(select 1 from gq_private.audit_events
where actor_auth_id='d471f495-c31b-41a8-afb6-f5048b2f8508' and action='invitation.revoke'
and target_id='22e25f10-7ed6-4f0a-a84f-0839c9b733d0' and outcome='allowed' and occurred_at is not null)),
'Revocation audit records actor, target and time');
select ok((select exists(select 1 from gq_private.audit_events
where actor_auth_id='d471f495-c31b-41a8-afb6-f5048b2f8508' and action='staff.deactivate'
and target_id='2d6c0348-cd59-43f2-b577-c530562f6f42' and outcome='allowed' and occurred_at is not null)),
'Deactivation audit records actor, target and time');
select set_config('request.jwt.claims','{"sub":"22e25f10-7ed6-4f0a-a84f-0839c9b733d0","role":"authenticated","session_id":"f46ce0af-f6ba-452c-a4c0-b9a3aef3f1e7","aal":"aal1"}',true);
set local role authenticated;
select is(public.hub_invitation_check('072d4f3b-76cd-40d0-8f80-82c1605b47a6')->>'ok','false','Revoked link fails the preflight');
select is(public.hub_accept_invitation('072d4f3b-76cd-40d0-8f80-82c1605b47a6')->>'ok','false','Revoked link cannot link a Staff identity');
reset role;
-- Simulate expiration without waiting for the alternate delivery TTL.
insert into gq_private.invitations(id,staff_id,status,expires_at,created_by,alternate_email,alternate_token_digest)
values('bddbe353-19c5-43b8-966a-41a8a98792b2','22e25f10-7ed6-4f0a-a84f-0839c9b733d0','sending',now()-interval '1 second',
  'd471f495-c31b-41a8-afb6-f5048b2f8508','alternate-expired@sql.example.test',repeat('a',64));
set local role authenticated;
select throws_ok($$select public.hub_alternate_invitation_issue('bddbe353-19c5-43b8-966a-41a8a98792b2','alternate-expired@sql.example.test',repeat('a',64))$$,
  '42501',null,'Authenticated users cannot issue their own alternate verification proof');
reset role;
set local role service_role;
select is(public.hub_alternate_invitation_verify('bddbe353-19c5-43b8-966a-41a8a98792b2',
  'alternate-expired@sql.example.test',repeat('a',64))->>'ok','false','Expired alternate proof is rejected');
reset role;
select throws_ok($$update gq_private.invitations set status='sent' where id='bddbe353-19c5-43b8-966a-41a8a98792b2'$$,
  '23514',null,'Alternate invitation cannot become sent before recipient verification');

-- Simulated staging addresses. These checks never contact an email provider.
insert into public.staff(id,email,display_name)
values('3bf42776-1f35-4059-ac6a-acde205a11ca','staging-primary@example.com','Staging recipient fixture');
select set_config('request.jwt.claims','{"sub":"b055623b-7e22-4d44-85a1-750c1c34eca2","role":"authenticated","session_id":"879c6af1-1623-428e-97cb-df49d1750842","aal":"aal1"}',true);
set local role authenticated;
select is(public.hub_alternate_invitation_prepare('3bf42776-1f35-4059-ac6a-acde205a11ca','staging-alternate@example.com')->>'ok',
  'false','Real addresses fail closed with no staging approval');
reset role;
insert into gq_private.staging_alternate_recipients values('staging-primary@example.com','staging-alternate@example.com');
set local role authenticated;
select is(public.hub_alternate_invitation_prepare('3bf42776-1f35-4059-ac6a-acde205a11ca','different@example.com')->>'ok',
  'false','Approval is for the exact alternate address');
select is(public.hub_alternate_invitation_prepare('3bf42776-1f35-4059-ac6a-acde205a11ca','staging-alternate@example.com')->>'ok',
  'true','An authorized Manager can prepare an invitation for an approved pair');
reset role;
delete from gq_private.staging_alternate_recipients where primary_email='staging-primary@example.com';
select throws_ok($$update gq_private.invitations set alternate_token_digest=repeat('a',64)
  where staff_id='3bf42776-1f35-4059-ac6a-acde205a11ca'$$,
  '42501','Alternate recipient is not approved','Removing approval blocks token issuance');
select * from finish();rollback;
