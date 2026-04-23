-- Davet kodu ile aileye katılım için güvenli RPC.
-- RLS'i bozmadan, kullanıcının daveti görmeden kullanmasını sağlar.

create or replace function public.accept_invitation(invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_invite record;
begin
  if v_user_id is null then
    raise exception 'not_authenticated';
  end if;

  -- Daveti bul (security definer olduğu için RLS bypass edilir)
  select id, family_id, role, expires_at, used_by, used_at
    into v_invite
  from public.invitations
  where code = upper(invite_code)
  limit 1;

  if not found then
    raise exception 'invalid_code';
  end if;

  if v_invite.used_by is not null then
    raise exception 'already_used';
  end if;

  if v_invite.expires_at is not null and v_invite.expires_at < now() then
    raise exception 'expired';
  end if;

  -- Zaten üye mi?
  if exists (
    select 1 from public.family_members
    where family_id = v_invite.family_id and user_id = v_user_id
  ) then
    raise exception 'already_member';
  end if;

  -- Üye yap
  insert into public.family_members (family_id, user_id, role)
  values (v_invite.family_id, v_user_id, v_invite.role);

  -- Daveti işaretle
  update public.invitations
     set used_by = v_user_id, used_at = now()
   where id = v_invite.id;

  return v_invite.family_id;
end;
$$;

-- Anonim kullanıcılar değil, sadece kayıtlı (authenticated) kullanıcılar çağırabilir
revoke all on function public.accept_invitation(text) from public;
grant execute on function public.accept_invitation(text) to authenticated;
