-- "Write for us": guest blog submissions, reviewed in the editorial desk.
-- Safe to run more than once. Run in the Supabase SQL editor.
--
-- Until this has been applied the blog's submission form falls back to email
-- (it opens the writer's email app, addressed to the editorial team).
--
-- Submissions hold writers' names and contact details, so only editors named
-- in public.blog_editors (or with role "admin" in app_metadata, which only the
-- Supabase dashboard can set) can read or change them. Anyone may send one.

-- 1. Who counts as an editor -------------------------------------------------

create table if not exists public.blog_editors (
  email text primary key check (email = lower(email)),
  added_at timestamptz not null default now()
);

alter table public.blog_editors enable row level security;
-- No policies: the list is managed here in the SQL editor only.

-- Add each editor's sign-in email (lower case), then run again when it changes:
-- insert into public.blog_editors (email) values ('editor@unijos.edu.ng') on conflict do nothing;

create or replace function public.is_blog_editor()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    or exists (
      -- Listed editors, once their email address has been confirmed.
      select 1
      from auth.users u
      join public.blog_editors e on e.email = lower(u.email)
      where u.id = auth.uid()
        and u.email_confirmed_at is not null
    );
$$;

-- 2. Submissions --------------------------------------------------------------

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200 and email like '%_@_%.__%'),
  affiliation text check (char_length(affiliation) <= 200),
  role text check (char_length(role) <= 120),
  phone text check (char_length(phone) <= 40),

  title text not null check (char_length(title) between 5 and 200),
  category text check (char_length(category) <= 40),
  summary text not null check (char_length(summary) between 20 and 1200),
  body text check (char_length(body) <= 40000),
  draft_url text check (draft_url is null or (char_length(draft_url) <= 500 and draft_url ~* '^https?://')),
  photos_url text check (photos_url is null or (char_length(photos_url) <= 500 and photos_url ~* '^https?://')),

  original_work boolean not null default false,
  agrees_to_edit boolean not null default false,

  status text not null default 'new'
    check (status in ('new', 'reviewing', 'accepted', 'declined', 'published')),
  editor_notes text check (char_length(editor_notes) <= 4000),
  article_id text,

  -- A body or a link to the draft is required.
  constraint submissions_has_draft check (body is not null or draft_url is not null)
);

create index if not exists submissions_status_created_idx
  on public.submissions (status, created_at desc);

alter table public.submissions enable row level security;

drop policy if exists "Anyone can send a submission" on public.submissions;
create policy "Anyone can send a submission"
  on public.submissions for insert
  to anon, authenticated
  with check (
    status = 'new'
    and editor_notes is null
    and article_id is null
    and original_work
    and agrees_to_edit
  );

drop policy if exists "Editors read submissions" on public.submissions;
create policy "Editors read submissions"
  on public.submissions for select
  to authenticated
  using (public.is_blog_editor());

drop policy if exists "Editors update submissions" on public.submissions;
create policy "Editors update submissions"
  on public.submissions for update
  to authenticated
  using (public.is_blog_editor())
  with check (public.is_blog_editor());

drop policy if exists "Editors delete submissions" on public.submissions;
create policy "Editors delete submissions"
  on public.submissions for delete
  to authenticated
  using (public.is_blog_editor());

create or replace function public.submissions_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists submissions_touch on public.submissions;
create trigger submissions_touch
  before update on public.submissions
  for each row execute function public.submissions_touch();
