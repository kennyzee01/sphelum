-- Sphelum CMS: tables, access rules and media storage. Run once on a new Supabase project
-- (SQL editor, or `npx supabase db push --db-url "$SUPABASE_DB_URL"`). Safe to read top to bottom:
--
--   admins       who may sign in to /admin (owner or editor)
--   entries      every editable thing: projects, case studies, testimonials, homepage sections and
--                settings. Each keeps a working copy (`draft`) and the live copy (`data`).
--   revisions    a copy of each entry every time it is published
--   media        the media library: files bundled with the site and files uploaded to storage
--
-- The public site reads only the view `published_entries`. Everything else needs a signed-in admin,
-- enforced here by row-level security, not by the admin screens.

create extension if not exists pgcrypto;

-- ------------------------------------------------------------------ admins

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner') $$;

alter table public.admins enable row level security;

create policy "admins see themselves, owners see all" on public.admins
  for select to authenticated using (user_id = auth.uid() or public.is_owner());
create policy "owners add admins" on public.admins
  for insert to authenticated with check (public.is_owner());
create policy "owners change admins" on public.admins
  for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "owners remove admins" on public.admins
  for delete to authenticated using (public.is_owner() and user_id <> auth.uid());

-- An owner adds an admin by email. The person must already have an account (Authentication → Users,
-- or a sign-up invitation from the Supabase dashboard); this only grants access to /admin.
create or replace function public.add_admin(admin_email text, admin_role text default 'editor') returns void
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid;
begin
  if not public.is_owner() then
    raise exception 'Only an owner can add admins.';
  end if;
  if admin_role not in ('owner', 'editor') then
    raise exception 'Unknown role.';
  end if;
  select id into uid from auth.users where lower(email) = lower(admin_email);
  if uid is null then
    raise exception 'No account uses that email yet. Create it under Authentication → Users first.';
  end if;
  insert into public.admins (user_id, email, role) values (uid, lower(admin_email), admin_role)
  on conflict (user_id) do update set role = excluded.role;
end
$$;

revoke all on function public.add_admin(text, text) from anon;

-- ----------------------------------------------------------------- entries

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('project', 'case', 'testimonial', 'section', 'settings')),
  -- The slug for projects and case studies (/work/<key>); the section or settings group otherwise.
  key text not null check (key ~ '^[a-z0-9][a-z0-9-]*$'),
  -- A case study's project.
  project_id uuid references public.entries (id) on delete set null,
  sort integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  -- What the public site shows: null until first published.
  data jsonb,
  -- The working copy the admin edits. Publishing copies it to `data`.
  draft jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  unique (type, key)
);

create index if not exists entries_type_sort on public.entries (type, sort);
create index if not exists entries_updated on public.entries (updated_at desc);

create or replace function public.entries_guard() returns trigger
language plpgsql set search_path = public
as $$
begin
  if new.project_id is not null
     and not exists (select 1 from public.entries where id = new.project_id and type = 'project') then
    raise exception 'A case study can only belong to a project.';
  end if;
  if new.type = 'case' and new.status = 'published' and new.project_id is null then
    if tg_op = 'UPDATE' and old.project_id is not null and old.status = 'published' then
      -- Its project was deleted (or unlinked): it leaves the site and waits as a draft.
      new.status := 'draft';
    else
      raise exception 'Link the case study to its project before publishing it.';
    end if;
  end if;
  if new.status = 'published' and new.data is null then
    raise exception 'Nothing has been published yet: publish the draft.';
  end if;
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end
$$;

drop trigger if exists entries_guard on public.entries;
create trigger entries_guard before insert or update on public.entries
  for each row execute function public.entries_guard();

alter table public.entries enable row level security;

create policy "admins read entries" on public.entries for select to authenticated using (public.is_admin());
create policy "admins add entries" on public.entries for insert to authenticated with check (public.is_admin());
create policy "admins change entries" on public.entries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins remove entries" on public.entries for delete to authenticated using (public.is_admin());

-- What the public site can see: published entries only, live copy only. A case study shows only
-- while its project is published too. The view runs as its owner, so it can read past the rules
-- above; the public cannot read the table itself.
create or replace view public.published_entries as
  select e.type, e.key, e.sort, e.data, e.published_at, p.key as project_key
  from public.entries e
  left join public.entries p on p.id = e.project_id
  where e.status = 'published'
    and e.data is not null
    and (e.type <> 'case' or p.status = 'published');

revoke all on public.entries from anon;
revoke all on public.published_entries from anon, authenticated;
grant select on public.published_entries to anon, authenticated;

-- --------------------------------------------------------------- revisions

create table if not exists public.revisions (
  id bigserial primary key,
  entry_id uuid not null references public.entries (id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users (id) on delete set null
);

create index if not exists revisions_entry on public.revisions (entry_id, created_at desc);

alter table public.revisions enable row level security;
create policy "admins read revisions" on public.revisions for select to authenticated using (public.is_admin());
create policy "admins add revisions" on public.revisions for insert to authenticated with check (public.is_admin());
revoke all on public.revisions from anon;

-- Publish: the draft becomes the live copy, and a revision is kept. Runs with the caller's rights,
-- so only an admin can publish.
create or replace function public.publish_entry(entry uuid) returns public.entries
language plpgsql security invoker set search_path = public
as $$
declare
  row public.entries;
begin
  update public.entries
     set data = draft, status = 'published', published_at = now()
   where id = entry
  returning * into row;
  if row.id is null then
    raise exception 'Entry not found, or you may not publish it.';
  end if;
  insert into public.revisions (entry_id, data) values (row.id, row.data);
  return row;
end
$$;

revoke all on function public.publish_entry(uuid) from anon;

-- Preview: everything not archived, drafts included, for a signed-in admin.
create or replace function public.preview_entries() returns table (type text, key text, sort integer, data jsonb, project_key text)
language sql stable security invoker set search_path = public
as $$
  select e.type, e.key, e.sort, e.draft, p.key
  from public.entries e
  left join public.entries p on p.id = e.project_id
  where e.status <> 'archived' and public.is_admin()
$$;

revoke all on function public.preview_entries() from anon;

-- ------------------------------------------------------------------- media

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  -- What the site references. Images exported at several widths are referenced by their base:
  -- <url>-<width>.webp for each of `widths`.
  url text not null unique,
  -- Its place in the `media` storage bucket; null for files bundled with the site (public/media).
  storage_path text,
  kind text not null check (kind in ('image', 'video', 'file')),
  mime text,
  bytes bigint,
  width integer,
  height integer,
  widths integer[] not null default '{}',
  folder text not null default '',
  name text not null,
  alt text not null default '',
  -- Video defaults copied into a film when it is placed: autoplay, muted, loop, poster, fit.
  video jsonb not null default '{}'::jsonb,
  builtin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists media_folder on public.media (folder);

alter table public.media enable row level security;
create policy "admins read media" on public.media for select to authenticated using (public.is_admin());
create policy "admins add media" on public.media for insert to authenticated with check (public.is_admin());
create policy "admins change media" on public.media for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins remove media" on public.media for delete to authenticated using (public.is_admin() and not builtin);
revoke all on public.media from anon;

-- ----------------------------------------------------------------- storage

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do nothing;

create policy "media files are public" on storage.objects
  for select using (bucket_id = 'media');
create policy "admins upload media files" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "admins replace media files" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
create policy "admins delete media files" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());
