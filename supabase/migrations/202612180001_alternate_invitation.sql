begin;

alter table gq_private.invitations
  add column alternate_email text,
  add column alternate_token_digest text,
  add column alternate_verified_at timestamptz,
  add constraint alternate_proof_required check (
    alternate_email is null or status not in ('sent','accepted') or alternate_verified_at is not null
  );

create unique index one_pending_alternate_recipient
  on gq_private.invitations(alternate_email)
  where alternate_email is not null and status in ('sending','sent');

create function public.hub_alternate_invitation_prepare(target_id uuid, recipient text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare target public.staff; invitation uuid;
begin
  select * into target from public.staff where id=target_id for update;
  if not found or not gq_private.can_manage(target_id)
    or not exists(select 1 from public.staff where id=gq_private.current_staff_id() and operational_role='manager')
    or not target.active or target.registered_at is not null
    or target.email not like '%.test'
    or recipient is null or length(recipient)>254 or recipient<>lower(recipient)
    or recipient !~ '^[^[:space:]@]+@[^[:space:]@]+[.]test$'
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

create function public.hub_alternate_invitation_issue(invitation_id uuid, recipient text, token_digest text)
returns jsonb language sql security definer set search_path='' as $$
  with issued as (
    update gq_private.invitations set alternate_token_digest=token_digest
    where id=invitation_id and alternate_email=recipient and alternate_verified_at is null
      and alternate_token_digest is null and status='sending' and expires_at>now()
      and token_digest ~ '^[0-9a-f]{64}$'
    returning id
  )
  select jsonb_build_object('ok',exists(select 1 from issued))
$$;

create function public.hub_alternate_invitation_verify(invitation_id uuid, recipient text, token_digest text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare target public.staff; inv gq_private.invitations; primary_id uuid;
begin
  select s.* into target from public.staff s join gq_private.invitations i on i.staff_id=s.id
    where i.id=invitation_id for update of s;
  select * into inv from gq_private.invitations where id=invitation_id for update;
  if target.id is null or not target.active or target.registered_at is not null
    or gq_private.privileged(target.id) or inv.status<>'sending' or inv.expires_at<=now()
    or inv.alternate_verified_at is not null or inv.alternate_email is null
    or inv.alternate_email is distinct from recipient
    or inv.alternate_token_digest is distinct from token_digest or token_digest is null
    or exists(select 1 from public.staff where email=recipient)
    or exists(select 1 from auth.users where lower(email)=recipient)
  then return jsonb_build_object('ok',false); end if;

  select id into primary_id from auth.users where lower(email)=target.email;
  if exists(select 1 from gq_private.identities where auth_user_id=primary_id)
  then return jsonb_build_object('ok',false); end if;

  update gq_private.invitations set alternate_verified_at=now(),alternate_token_digest=null
    where id=invitation_id;
  perform gq_private.audit('invitation.alternate_verified',invitation_id,true);
  return jsonb_build_object('ok',true,'id',invitation_id,'email',target.email,'primary_auth_id',primary_id);
end $$;

create function public.hub_alternate_invitation_delivery(invitation_id uuid, primary_auth_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare target public.staff; inv gq_private.invitations;
begin
  select s.* into target from public.staff s join gq_private.invitations i on i.staff_id=s.id
    where i.id=invitation_id for update of s;
  select * into inv from gq_private.invitations where id=invitation_id for update;
  if inv.id is null or inv.alternate_email is null or inv.status<>'sending'
  then return jsonb_build_object('ok',false); end if;
  if primary_auth_id is null then
    update gq_private.invitations set status='failed',alternate_token_digest=null where id=invitation_id;
    perform gq_private.audit('invitation.delivery_failed',invitation_id,true);
    return jsonb_build_object('ok',true);
  end if;
  if inv.alternate_verified_at is null or inv.expires_at<=now() or not target.active
    or target.registered_at is not null or gq_private.privileged(target.id)
    or not exists(select 1 from auth.users where id=primary_auth_id and lower(email)=target.email)
    or exists(select 1 from gq_private.identities where auth_user_id=primary_auth_id)
  then return jsonb_build_object('ok',false); end if;
  update gq_private.invitations set status='sent',expected_auth_id=primary_auth_id where id=invitation_id;
  perform gq_private.audit('invitation.sent',invitation_id,true);
  return jsonb_build_object('ok',true);
end $$;

revoke all on function public.hub_alternate_invitation_prepare(uuid,text) from public,anon,authenticated;
grant execute on function public.hub_alternate_invitation_prepare(uuid,text) to authenticated;
revoke all on function public.hub_alternate_invitation_issue(uuid,text,text),public.hub_alternate_invitation_verify(uuid,text,text),
  public.hub_alternate_invitation_delivery(uuid,uuid) from public,anon,authenticated;
grant execute on function public.hub_alternate_invitation_issue(uuid,text,text),public.hub_alternate_invitation_verify(uuid,text,text),
  public.hub_alternate_invitation_delivery(uuid,uuid) to service_role;

commit;
