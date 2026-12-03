-- Sphelum CMS: tighter access. Run after 0001_cms.sql. Safe to run more than once; changes no data.
--
-- 1. Functions. Postgres lets everyone (PUBLIC) execute a new function, and `revoke ... from anon`
--    in 0001 left that grant in place, so visitors could still call these. Each one refused them
--    anyway (it checks for an admin), but the grants now say so too: signed-in users only.
-- 2. Storage. The bucket is public, so the site loads files by their public address, which no
--    policy governs. The old "media files are public" read rule added nothing for that, but let
--    anyone list every file in the bucket, uploads for unpublished drafts included. Listing is now
--    for admins only; public addresses keep working.

revoke execute on function public.add_admin(text, text) from public, anon;
revoke execute on function public.publish_entry(uuid) from public, anon;
revoke execute on function public.preview_entries() from public, anon;
grant execute on function public.add_admin(text, text) to authenticated;
grant execute on function public.publish_entry(uuid) to authenticated;
grant execute on function public.preview_entries() to authenticated;

drop policy if exists "media files are public" on storage.objects;
drop policy if exists "admins list media files" on storage.objects;
create policy "admins list media files" on storage.objects
  for select to authenticated using (bucket_id = 'media' and public.is_admin());
