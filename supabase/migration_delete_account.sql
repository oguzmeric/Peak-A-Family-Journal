-- Peak: self-serve account deletion (App Store compliance)
-- Kullanıcının kendi hesabını silmesine izin verir. Tüm bağlı veriler cascade siler.

create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  -- Cascade siler:
  -- auth.users → public.users → families (created_by), family_members (user_id)
  -- families → children, invitations
  -- children → memories → memory_photos
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_account() from public;
grant execute on function public.delete_account() to authenticated;
