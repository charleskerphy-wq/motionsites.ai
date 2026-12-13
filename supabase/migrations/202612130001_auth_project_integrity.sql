-- Derilum auth and project integrity hardening.
-- Applied to the dedicated Derilum Supabase project.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

insert into public.profiles (id, display_name)
select u.id, nullif(trim(u.raw_user_meta_data ->> 'display_name'), '')
from auth.users u
on conflict (id) do nothing;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'projects_title_length_check' and conrelid = 'public.projects'::regclass) then
    alter table public.projects add constraint projects_title_length_check check (char_length(title) between 1 and 160);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'project_versions_html_size_check' and conrelid = 'public.project_versions'::regclass) then
    alter table public.project_versions add constraint project_versions_html_size_check check (octet_length(generated_html) <= 1000000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'project_versions_prompt_length_check' and conrelid = 'public.project_versions'::regclass) then
    alter table public.project_versions add constraint project_versions_prompt_length_check check (char_length(prompt) <= 4000);
  end if;
end;
$$;
