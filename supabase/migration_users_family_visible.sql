-- Aile üyelerinin birbirini (public.users) görebilmesi için ek SELECT policy.
-- Mevcut "users_self" policy'sinin yanına eklenir; PostgreSQL OR mantığıyla birleştirir.

drop policy if exists users_family_visible on public.users;
create policy users_family_visible on public.users
  for select
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.family_members fm_self
      join public.family_members fm_other
        on fm_self.family_id = fm_other.family_id
      where fm_self.user_id = auth.uid()
        and fm_other.user_id = users.id
    )
  );
