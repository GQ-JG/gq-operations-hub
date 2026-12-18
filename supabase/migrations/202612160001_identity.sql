-- DEVELOPMENT implementation. Review and test against isolated Supabase before use.
-- Does not apply the Phase 0 attendance/time-off proposal.
begin;
create schema gq_private;
revoke all on schema gq_private from public, anon, authenticated;
create table public.staff (
 id uuid primary key default gen_random_uuid(),
 email text not null unique check(email=lower(email) and length(email)<=254),
 display_name text not null check(length(display_name) between 1 and 160),
 department text not null default '' check(length(department)<=160),
 operational_role text not null default 'employee' check(operational_role in ('employee','manager')),
 active boolean not null default true,
 registered_at timestamptz,
 created_at timestamptz not null default now()
);
create table gq_private.identities (
 staff_id uuid primary key references public.staff(id), auth_user_id uuid unique references auth.users(id),
 sessions_revoked_before timestamptz not null default '-infinity'
);
create table gq_private.permissions (staff_id uuid references public.staff(id),permission text not null check(permission in ('employees.manage','kb.manage','kb.publish','system.configure','integrations.manage')), primary key(staff_id,permission));
create table gq_private.custodians (staff_id uuid primary key references public.staff(id), granted_at timestamptz not null default now(), revoked_at timestamptz);
create table gq_private.revoked_sessions (session_id uuid primary key, revoked_at timestamptz not null default now());
create table public.teams (id uuid primary key default gen_random_uuid(),name text not null);
create table gq_private.team_members (staff_id uuid references public.staff(id), team_id uuid references public.teams(id),primary key(staff_id,team_id));
create table gq_private.manager_teams (staff_id uuid references public.staff(id), team_id uuid references public.teams(id),primary key(staff_id,team_id));
create table public.staff_private (staff_id uuid primary key references public.staff(id),test_note text not null default 'Synthetic development record');
create table public.kb_articles (id uuid primary key default gen_random_uuid(),title text not null,body text not null,status text not null check(status in ('draft','review','published','archived')),company_visible boolean not null default false);
create table gq_private.article_roles (article_id uuid references public.kb_articles(id),role text check(role in ('employee','manager')),primary key(article_id,role));
create table gq_private.access_groups (id uuid primary key default gen_random_uuid(),name text not null);
create table gq_private.group_members (group_id uuid references gq_private.access_groups(id),staff_id uuid references public.staff(id),primary key(group_id,staff_id));
create table gq_private.article_groups (article_id uuid references public.kb_articles(id),group_id uuid references gq_private.access_groups(id),primary key(article_id,group_id));
create table gq_private.settings (singleton boolean primary key default true check(singleton),invitation_ttl_seconds integer not null default 3600 check(invitation_ttl_seconds between 300 and 604800),security_enabled boolean not null default false);
insert into gq_private.settings(singleton) values(true);
create table gq_private.invitations (
 id uuid primary key default gen_random_uuid(),staff_id uuid not null references public.staff(id),expected_auth_id uuid references auth.users(id),
 status text not null check(status in ('sending','sent','accepted','revoked','failed')),
 expires_at timestamptz not null,created_by uuid not null references public.staff(id),created_at timestamptz not null default now(),accepted_at timestamptz,revoked_at timestamptz
 -- Provider holds hashed native invitation credentials. No raw token, bearer token hash or application token stored here.
);
create unique index one_pending_invitation on gq_private.invitations(staff_id) where status in ('sending','sent');
create table gq_private.audit_events (id bigint generated always as identity primary key,actor_auth_id uuid,action text not null,target_id uuid,outcome text not null check(outcome in ('allowed','denied')),occurred_at timestamptz not null default now());
-- Future role/grant mutations must consume dual-control requests; there is deliberately no public mutation interface yet.
create table gq_private.security_change_requests (id uuid primary key default gen_random_uuid(),target_staff_id uuid not null references public.staff(id),requested_by uuid not null references public.staff(id),approved_by uuid references public.staff(id),change jsonb not null,status text not null default 'pending' check(status in ('pending','approved','rejected','applied')),created_at timestamptz not null default now(),check(approved_by is null or approved_by<>requested_by),check(target_staff_id<>requested_by));

create function gq_private.audit(action_name text,target uuid,allowed boolean) returns void language sql security definer set search_path='' as $$
 insert into gq_private.audit_events(actor_auth_id,action,target_id,outcome) values(auth.uid(),action_name,target,case when allowed then 'allowed' else 'denied' end)
$$;
create function gq_private.current_staff_id() returns uuid language sql stable security definer set search_path='' as $$
 select s.id from public.staff s join gq_private.identities i on i.staff_id=s.id
 where i.auth_user_id=auth.uid() and s.active and s.registered_at is not null
 and exists(select 1 from auth.sessions se where se.id::text=auth.jwt()->>'session_id' and se.user_id=auth.uid() and se.created_at>i.sessions_revoked_before and (se.not_after is null or se.not_after>now()))
 and not exists(select 1 from gq_private.revoked_sessions r where r.session_id::text=auth.jwt()->>'session_id')
$$;
create function gq_private.has_permission(permission_name text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from gq_private.permissions p where p.staff_id=gq_private.current_staff_id() and p.permission=permission_name)
$$;
create function gq_private.supervises(target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.staff me join gq_private.manager_teams mt on mt.staff_id=me.id join gq_private.team_members tm on tm.team_id=mt.team_id where me.id=gq_private.current_staff_id() and me.operational_role='manager' and tm.staff_id=target)
$$;
create function gq_private.privileged(target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.staff s where s.id=target and s.operational_role='manager') or exists(select 1 from gq_private.permissions where staff_id=target) or exists(select 1 from gq_private.custodians where staff_id=target and revoked_at is null)
$$;
create function gq_private.can_manage(target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.staff where id=target) and gq_private.has_permission('employees.manage') and target<>gq_private.current_staff_id() and not gq_private.privileged(target)
$$;
create function gq_private.can_read_article(target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.kb_articles a join public.staff s on s.id=gq_private.current_staff_id() where a.id=target and a.status='published' and (a.company_visible or exists(select 1 from gq_private.article_roles ar where ar.article_id=a.id and (ar.role=s.operational_role or ar.role='employee' and s.operational_role='manager')) or exists(select 1 from gq_private.article_groups ag join gq_private.group_members gm on gm.group_id=ag.group_id where ag.article_id=a.id and gm.staff_id=s.id)))
$$;
create function public.hub_actor() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',s.id,'display_name',s.display_name,'email',s.email,'operational_role',s.operational_role,'permissions',coalesce((select jsonb_agg(permission order by permission) from gq_private.permissions where staff_id=s.id),'[]'::jsonb)) from public.staff s where s.id=gq_private.current_staff_id()
$$;
create function public.hub_people() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not gq_private.has_permission('employees.manage') then perform gq_private.audit('people.read',null,false); return '[]'::jsonb; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'display_name',s.display_name,'email',s.email,'department',s.department,'active',s.active,'operational_role',s.operational_role,'registered',s.registered_at is not null,'can_manage',gq_private.can_manage(s.id),'invitation_status',case when last_inv.status in ('sending','sent') and last_inv.expires_at<now() then 'expired' else coalesce(last_inv.status,'not invited') end) order by s.created_at desc) from public.staff s left join lateral(select status,expires_at from gq_private.invitations where staff_id=s.id order by created_at desc limit 1) last_inv on true),'[]'::jsonb);
end $$;
create function public.hub_staff_create(staff_name text,staff_email text,staff_department text default '') returns jsonb language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 if not gq_private.has_permission('employees.manage') then perform gq_private.audit('staff.create',null,false);return jsonb_build_object('ok',false);end if;
 if length(trim(staff_name)) not between 1 and 160 or length(staff_department)>160 or staff_email!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or length(staff_email)>254 or lower(staff_email) not like '%.test' then return jsonb_build_object('ok',false);end if;
 insert into public.staff(display_name,email,department) values(trim(staff_name),lower(trim(staff_email)),staff_department) on conflict(email) do nothing returning id into target;
 if target is null then perform gq_private.audit('staff.create',null,false);return jsonb_build_object('ok',false);end if;
 insert into gq_private.identities(staff_id) values(target);
 perform gq_private.audit('staff.create',target,true);return jsonb_build_object('ok',true,'id',target);
end $$;
create function public.hub_staff_update(staff_id uuid,staff_name text,staff_department text,is_active boolean) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.staff s where s.id=staff_id for update;
 if not gq_private.can_manage(staff_id) then perform gq_private.audit('staff.update',staff_id,false);return jsonb_build_object('ok',false);end if;
 if length(trim(staff_name)) not between 1 and 160 or length(staff_department)>160 or is_active is null then return jsonb_build_object('ok',false);end if;
 if not is_active then
 update gq_private.identities i set sessions_revoked_before=clock_timestamp() where i.staff_id=hub_staff_update.staff_id;
 update gq_private.invitations i set status='revoked',revoked_at=now() where i.staff_id=hub_staff_update.staff_id and status in ('sending','sent');
 end if;
 update public.staff s set display_name=trim(staff_name),department=staff_department,active=is_active where s.id=staff_id;
 perform gq_private.audit(case when is_active then 'staff.update_or_activate' else 'staff.deactivate' end,staff_id,true);return jsonb_build_object('ok',true);
end $$;
create function public.hub_invitation_prepare(staff_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare target public.staff; invitation uuid; known_auth uuid;
begin
 select * into target from public.staff s where s.id=staff_id for update;
 if not found or not gq_private.can_manage(staff_id) or not target.active or target.registered_at is not null then perform gq_private.audit('invitation.generate',staff_id,false);return jsonb_build_object('ok',false);end if;
 select u.id into known_auth from auth.users u where lower(u.email)=target.email;
 if exists(select 1 from gq_private.identities i where i.auth_user_id=known_auth and i.staff_id<>hub_invitation_prepare.staff_id) then perform gq_private.audit('invitation.generate',staff_id,false);return jsonb_build_object('ok',false);end if;
 update gq_private.invitations i set status='revoked',revoked_at=now() where i.staff_id=hub_invitation_prepare.staff_id and status in ('sending','sent');
 insert into gq_private.invitations(staff_id,expected_auth_id,status,expires_at,created_by) values(staff_id,known_auth,'sending',now()+make_interval(secs=>(select invitation_ttl_seconds from gq_private.settings)),gq_private.current_staff_id()) returning id into invitation;
 perform gq_private.audit('invitation.generate',invitation,true);return jsonb_build_object('ok',true,'id',invitation,'email',target.email,'existing_identity',known_auth is not null);
end $$;
create function public.hub_invitation_sent(invitation_id uuid,expected_auth_id uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare inv gq_private.invitations; target public.staff; actual_uid uuid;
begin
 select s.* into target from public.staff s join gq_private.invitations i on i.staff_id=s.id where i.id=invitation_id for update of s;
 select * into inv from gq_private.invitations i where i.id=invitation_id for update;
 if inv.id is null or not gq_private.can_manage(target.id) or not target.active or target.registered_at is not null or inv.status<>'sending' or inv.expires_at<=now() then perform gq_private.audit('invitation.sent',invitation_id,false);return jsonb_build_object('ok',false);end if;
 actual_uid=coalesce(expected_auth_id,inv.expected_auth_id);
 if actual_uid is null or not exists(select 1 from auth.users u where u.id=actual_uid and lower(u.email)=target.email) or exists(select 1 from gq_private.identities i where i.auth_user_id=actual_uid and i.staff_id<>target.id) then perform gq_private.audit('invitation.sent',invitation_id,false);return jsonb_build_object('ok',false);end if;
 update gq_private.invitations i set status='sent',expected_auth_id=actual_uid where i.id=invitation_id;
 perform gq_private.audit('invitation.sent',invitation_id,true);return jsonb_build_object('ok',true);
end $$;
create function public.hub_invitation_failed(invitation_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 select i.staff_id into target from gq_private.invitations i where i.id=invitation_id;
 if not gq_private.can_manage(target) then perform gq_private.audit('invitation.failed',invitation_id,false);return jsonb_build_object('ok',false);end if;
 update gq_private.invitations i set status='failed' where i.id=invitation_id and i.status='sending';
 perform gq_private.audit('invitation.delivery_failed',invitation_id,true);return jsonb_build_object('ok',true);
end $$;
create function public.hub_invitation_revoke(staff_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.staff s where s.id=staff_id for update;
 if not gq_private.can_manage(staff_id) then perform gq_private.audit('invitation.revoke',staff_id,false);return jsonb_build_object('ok',false);end if;
 update gq_private.invitations i set status='revoked',revoked_at=now() where i.staff_id=hub_invitation_revoke.staff_id and i.status in ('sending','sent');
 perform gq_private.audit('invitation.revoke',staff_id,true);return jsonb_build_object('ok',true);
end $$;
create function gq_private.invitation_valid(invitation_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from gq_private.invitations i join public.staff s on s.id=i.staff_id join auth.users u on u.id=i.expected_auth_id join gq_private.identities ident on ident.staff_id=s.id where i.id=invitation_id and i.status='sent' and i.expires_at>now() and s.active and s.registered_at is null and ident.auth_user_id is null and u.id=auth.uid() and u.email_confirmed_at is not null and lower(u.email)=s.email and exists(select 1 from auth.sessions se where se.id::text=auth.jwt()->>'session_id' and se.user_id=auth.uid() and (se.not_after is null or se.not_after>now())))
$$;
create function public.hub_invitation_check(invitation_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare valid boolean;
begin valid=gq_private.invitation_valid(invitation_id);if not valid then perform gq_private.audit('invitation.check',invitation_id,false);end if;return jsonb_build_object('ok',valid);end $$;
create function public.hub_accept_invitation(invitation_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 select s.id into target from public.staff s join gq_private.invitations i on i.staff_id=s.id where i.id=invitation_id for update of s;
 perform 1 from gq_private.invitations i where i.id=invitation_id for update;
 if not gq_private.invitation_valid(invitation_id) then perform gq_private.audit('invitation.accept',invitation_id,false);return jsonb_build_object('ok',false);end if;
 if exists(select 1 from gq_private.identities i where i.auth_user_id=auth.uid()) then perform gq_private.audit('invitation.accept',invitation_id,false);return jsonb_build_object('ok',false);end if;
 update gq_private.identities i set auth_user_id=auth.uid() where i.staff_id=target and i.auth_user_id is null;
 update public.staff s set registered_at=now() where s.id=target;
 update gq_private.invitations i set status='accepted',accepted_at=now() where i.id=invitation_id;
 perform gq_private.audit('invitation.accept',invitation_id,true);return jsonb_build_object('ok',true);
end $$;
create function public.hub_revoke_session() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from auth.sessions se where se.id::text=auth.jwt()->>'session_id' and se.user_id=auth.uid()) then return jsonb_build_object('ok',false);end if;
 insert into gq_private.revoked_sessions(session_id) values((auth.jwt()->>'session_id')::uuid) on conflict do nothing;
 perform gq_private.audit('session.revoke',null,true);return jsonb_build_object('ok',true);
end $$;
create function public.hub_recovery_completed() returns jsonb language plpgsql security definer set search_path='' as $$
declare target uuid=gq_private.current_staff_id();
begin
 if target is null then perform gq_private.audit('recovery.complete',null,false);return jsonb_build_object('ok',false);end if;
 update gq_private.identities i set sessions_revoked_before=clock_timestamp() where i.staff_id=target;
 perform gq_private.audit('recovery.complete',target,true);return jsonb_build_object('ok',true);
end $$;
create function public.hub_audit_denial(operation text) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or operation not in ('people','security','team') then return jsonb_build_object('ok',false);end if;
 perform gq_private.audit('api.'||operation,null,false);return jsonb_build_object('ok',true);
end $$;
-- Table privileges AND RLS. No direct DML on Staff/security tables, even for Admin.
alter table public.staff enable row level security;
alter table public.staff_private enable row level security;
alter table public.teams enable row level security;
alter table public.kb_articles enable row level security;
create policy staff_read on public.staff for select to authenticated using(id=gq_private.current_staff_id() or gq_private.has_permission('employees.manage') or gq_private.supervises(id));
create policy private_read on public.staff_private for select to authenticated using(staff_id=gq_private.current_staff_id() or gq_private.supervises(staff_id));
create policy teams_read on public.teams for select to authenticated using(exists(select 1 from gq_private.team_members tm where tm.staff_id=gq_private.current_staff_id() and tm.team_id=id) or exists(select 1 from gq_private.manager_teams mt where mt.staff_id=gq_private.current_staff_id() and mt.team_id=id));
-- team policy must not query private joins under caller privileges; helper below owns the lookup.
create function gq_private.can_read_team(target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from gq_private.team_members where staff_id=gq_private.current_staff_id() and team_id=target) or exists(select 1 from gq_private.manager_teams mt join public.staff s on s.id=mt.staff_id where s.id=gq_private.current_staff_id() and s.operational_role='manager' and mt.team_id=target)
$$;
drop policy teams_read on public.teams;
create policy teams_read on public.teams for select to authenticated using(gq_private.can_read_team(id));
create policy article_read on public.kb_articles for select to authenticated using(gq_private.can_read_article(id));
-- RLS also on private tables as defense in depth; no caller policies or direct grants.
do $$ declare t text;begin for t in select tablename from pg_tables where schemaname='gq_private' loop execute format('alter table gq_private.%I enable row level security',t);end loop;end $$;
revoke all on all tables in schema gq_private from public,anon,authenticated;
revoke all on public.staff,public.staff_private,public.teams,public.kb_articles from public,anon,authenticated;
grant select on public.staff,public.staff_private,public.teams,public.kb_articles to authenticated;
revoke all on all functions in schema gq_private from public,anon,authenticated;
-- Only explicitly expose the helpers needed by RLS. No raw private-table reads.
grant usage on schema gq_private to authenticated;
grant execute on function gq_private.current_staff_id(),gq_private.has_permission(text),gq_private.supervises(uuid),gq_private.can_read_article(uuid),gq_private.can_read_team(uuid) to authenticated;
-- New functions default to PUBLIC execute in PostgreSQL; remove it explicitly.
revoke all on function public.hub_actor(),public.hub_people(),public.hub_staff_create(text,text,text),public.hub_staff_update(uuid,text,text,boolean),public.hub_invitation_prepare(uuid),public.hub_invitation_sent(uuid,uuid),public.hub_invitation_failed(uuid),public.hub_invitation_revoke(uuid),public.hub_invitation_check(uuid),public.hub_accept_invitation(uuid),public.hub_revoke_session(),public.hub_recovery_completed(),public.hub_audit_denial(text) from public,anon,authenticated;
grant execute on function public.hub_actor(),public.hub_people(),public.hub_staff_create(text,text,text),public.hub_staff_update(uuid,text,text,boolean),public.hub_invitation_prepare(uuid),public.hub_invitation_sent(uuid,uuid),public.hub_invitation_failed(uuid),public.hub_invitation_revoke(uuid),public.hub_invitation_check(uuid),public.hub_accept_invitation(uuid),public.hub_revoke_session(),public.hub_recovery_completed(),public.hub_audit_denial(text) to authenticated;
commit;
