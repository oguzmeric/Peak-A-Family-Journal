-- Peak — Aile Anı Defteri şeması
-- Supabase SQL Editor'a yapıştırıp bir kez çalıştır.

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz default now()
);

do $$ begin
  create type family_role as enum ('admin', 'contributor', 'viewer');
exception when duplicate_object then null; end $$;

create table if not exists public.family_members (
  family_id uuid references public.families(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  role family_role not null default 'contributor',
  joined_at timestamptz default now(),
  primary key (family_id, user_id)
);

do $$ begin
  create type child_gender as enum ('boy', 'girl');
exception when duplicate_object then null; end $$;

create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  birthdate date not null,
  gender child_gender not null,
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  date date not null,
  note text,
  location text,
  milestone_type text,
  created_by uuid not null references public.users(id),
  created_at timestamptz default now()
);

create index if not exists memories_child_date_idx on public.memories(child_id, date desc);

create table if not exists public.memory_photos (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  storage_path text not null,
  width int,
  height int,
  created_at timestamptz default now()
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  code text unique not null,
  role family_role not null default 'contributor',
  expires_at timestamptz,
  used_by uuid references public.users(id),
  used_at timestamptz,
  created_by uuid not null references public.users(id),
  created_at timestamptz default now()
);

alter table public.users enable row level security;
alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.children enable row level security;
alter table public.memories enable row level security;
alter table public.memory_photos enable row level security;
alter table public.invitations enable row level security;

create or replace function public.is_family_member(fid uuid)
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.family_members where family_id = fid and user_id = auth.uid());
$$;

create or replace function public.is_family_admin(fid uuid)
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.family_members where family_id = fid and user_id = auth.uid() and role = 'admin');
$$;

drop policy if exists users_self on public.users;
create policy users_self on public.users for all using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists families_member_select on public.families;
create policy families_member_select on public.families for select using (public.is_family_member(id));

drop policy if exists families_insert on public.families;
create policy families_insert on public.families for insert with check (created_by = auth.uid());

drop policy if exists families_admin_update on public.families;
create policy families_admin_update on public.families for update using (public.is_family_admin(id));

drop policy if exists fm_select on public.family_members;
create policy fm_select on public.family_members for select using (public.is_family_member(family_id));

drop policy if exists fm_insert_self on public.family_members;
create policy fm_insert_self on public.family_members for insert with check (user_id = auth.uid() or public.is_family_admin(family_id));

drop policy if exists fm_admin_delete on public.family_members;
create policy fm_admin_delete on public.family_members for delete using (public.is_family_admin(family_id) or user_id = auth.uid());

drop policy if exists children_member_all on public.children;
create policy children_member_all on public.children for all
  using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));

drop policy if exists memories_select on public.memories;
create policy memories_select on public.memories for select using (
  exists (select 1 from public.children c where c.id = memories.child_id and public.is_family_member(c.family_id))
);

drop policy if exists memories_insert on public.memories;
create policy memories_insert on public.memories for insert with check (
  created_by = auth.uid() and exists (
    select 1 from public.children c where c.id = memories.child_id and public.is_family_member(c.family_id)
  )
);

drop policy if exists memories_update_own on public.memories;
create policy memories_update_own on public.memories for update using (created_by = auth.uid());

drop policy if exists memories_delete_own on public.memories;
create policy memories_delete_own on public.memories for delete using (created_by = auth.uid());

drop policy if exists photos_select on public.memory_photos;
create policy photos_select on public.memory_photos for select using (
  exists (select 1 from public.memories m join public.children c on c.id = m.child_id
          where m.id = memory_photos.memory_id and public.is_family_member(c.family_id))
);

drop policy if exists photos_insert on public.memory_photos;
create policy photos_insert on public.memory_photos for insert with check (
  exists (select 1 from public.memories m join public.children c on c.id = m.child_id
          where m.id = memory_photos.memory_id and public.is_family_member(c.family_id))
);

drop policy if exists photos_delete on public.memory_photos;
create policy photos_delete on public.memory_photos for delete using (
  exists (select 1 from public.memories m where m.id = memory_photos.memory_id and m.created_by = auth.uid())
);

drop policy if exists inv_select on public.invitations;
create policy inv_select on public.invitations for select using (public.is_family_member(family_id) or used_by = auth.uid());

drop policy if exists inv_insert_admin on public.invitations;
create policy inv_insert_admin on public.invitations for insert with check (public.is_family_admin(family_id) and created_by = auth.uid());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', new.email))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();
