-- Readable, fixed web addresses for stories: /news/students-study-a-working-dairy
-- instead of /news/news13. Safe to run more than once. Run in the Supabase SQL
-- editor.
--
-- Until this has been applied the blog still uses readable addresses, made
-- from each story's headline; old /news/<id> links redirect to them. With this
-- column the address is stored when a story is saved, so editing a headline
-- later no longer changes (and breaks) a link that has already been shared.

alter table public.articles
  add column if not exists slug text;

-- No two stories may share an address.
create unique index if not exists articles_slug_key
  on public.articles (slug)
  where slug is not null;

-- Existing stories get their address the next time they are saved in the
-- editorial desk. Until then the blog keeps using the headline-based address,
-- which is the same one, so nothing changes for readers.
