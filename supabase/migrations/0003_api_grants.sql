-- Sphelum CMS: table privileges for Supabase's API roles. Run after 0002_tighten_access.sql. Safe to run
-- more than once; changes no data.
--
-- Newer Supabase projects no longer grant the API roles access to new tables by default, so 0001's tables
-- were unreachable even for a signed-in admin (and for the import). Row-level security still decides which
-- rows each role sees; these grants only let the request reach it. They match 0001's policies one for one.
--
--   authenticated   what the admin needs; the policies limit it to users listed in `admins`
--   service_role    the one-time import (npm run cms:seed)
--   anon            nothing: visitors read only the view `published_entries` (granted in 0001)

grant select, insert, update, delete on public.admins to authenticated;
grant select, insert, update, delete on public.entries to authenticated;
grant select, insert on public.revisions to authenticated;
grant select, insert, update, delete on public.media to authenticated;
grant usage on sequence public.revisions_id_seq to authenticated;

grant select, insert, update, delete on public.admins, public.entries, public.revisions, public.media to service_role;
grant usage on sequence public.revisions_id_seq to service_role;
