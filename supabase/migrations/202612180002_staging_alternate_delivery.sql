begin;

-- Empty by default. Populate only in the company-owned staging database.
create table gq_private.staging_alternate_recipients (
  primary_email text not null,
  alternate_email text not null,
  primary key (primary_email,alternate_email),
  check (primary_email=lower(primary_email) and alternate_email=lower(alternate_email)),
  check (primary_email<>alternate_email and primary_email not like '%.test' and alternate_email not like '%.test')
);
revoke all on gq_private.staging_alternate_recipients from public,anon,authenticated;

create function gq_private.alternate_recipient_allowed(primary_address text, recipient text)
returns boolean language sql stable set search_path='' as $$
  select (primary_address like '%.test' and recipient like '%.test')
    or exists(select 1 from gq_private.staging_alternate_recipients
      where primary_email=primary_address and alternate_email=recipient)
$$;
revoke all on function gq_private.alternate_recipient_allowed(text,text) from public,anon,authenticated;

create or replace function public.hub_alternate_invitation_prepare(target_id uuid, recipient text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare target public.staff; invitation uuid;
begin
  select * into target from public.staff where id=target_id for update;
  if not found or not gq_private.can_manage(target_id)
    or not exists(select 1 from public.staff where id=gq_private.current_staff_id() and operational_role='manager')
    or not target.active or target.registered_at is not null
    or recipient is null or length(recipient)>254 or recipient<>lower(recipient)
    or recipient !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@.]+$'
    or not gq_private.alternate_recipient_allowed(target.email,recipient)
    or exists(select 1 from public.staff where email=recipient)
    or exists(select 1 from auth.users where lower(email)=recipient)
  then
    perform gq_private.audit('invitation.alternate_prepare',target_id,false);
    return jsonb_build_object('ok',false);
  end if;

  update gq_private.invitations set status='revoked',revoked_at=now()
    where (staff_id=target_id or alternate_email=recipient)
    and status in ('sending','sent') and expires_at<=now();
  insert into gq_private.invitations(staff_id,status,expires_at,created_by,alternate_email)
    values(target_id,'sending',now()+make_interval(secs=>(select invitation_ttl_seconds from gq_private.settings)),
      gq_private.current_staff_id(),recipient)
    on conflict do nothing returning id into invitation;
  perform gq_private.audit('invitation.alternate_prepare',coalesce(invitation,target_id),invitation is not null);
  return jsonb_build_object('ok',invitation is not null,'id',invitation);
end $$;

create or replace function gq_private.invitation_valid(invitation_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(
    select 1 from gq_private.invitations i
    join public.staff s on s.id=i.staff_id
    join auth.users u on u.id=i.expected_auth_id
    join gq_private.identities ident on ident.staff_id=s.id
    where i.id=invitation_id and i.status='sent' and i.expires_at>now()
      and s.active and s.registered_at is null and ident.auth_user_id is null
      and u.id=auth.uid() and u.email_confirmed_at is not null and lower(u.email)=s.email
      and (i.alternate_email is null or gq_private.alternate_recipient_allowed(s.email,i.alternate_email))
      and exists(select 1 from auth.sessions se
        where se.id::text=auth.jwt()->>'session_id' and se.user_id=auth.uid()
          and (se.not_after is null or se.not_after>now()))
  )
$$;

-- Recheck opt-in on issue, on recipient verification and when finishing setup.
-- Failed delivery and revocation remain possible after allowlist removal.
create function gq_private.check_alternate_recipient() returns trigger
language plpgsql set search_path='' as $$
begin
  if new.alternate_email is not null and new.status in ('sending','sent','accepted')
    and not exists(select 1 from public.staff s where s.id=new.staff_id
      and gq_private.alternate_recipient_allowed(s.email,new.alternate_email))
  then raise exception 'Alternate recipient is not approved' using errcode='42501'; end if;
  return new;
end $$;
revoke all on function gq_private.check_alternate_recipient() from public,anon,authenticated;
create trigger alternate_recipient_approval
  before insert or update of alternate_token_digest,alternate_verified_at,status on gq_private.invitations
  for each row execute function gq_private.check_alternate_recipient();

commit;
