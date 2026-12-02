create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  description text not null default '',
  category text not null default '',
  location text not null default '',
  delivery_mode text not null default 'in-person'
    check (delivery_mode in ('in-person', 'online', 'hybrid')),
  application_deadline date,
  start_date date,
  is_published boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.opportunities enable row level security;

revoke all on table public.opportunities from anon, authenticated;
grant select on table public.opportunities to anon, authenticated;
grant insert, update, delete on table public.opportunities to authenticated;

create policy "Published opportunities are visible to visitors"
on public.opportunities
for select
to anon, authenticated
using (is_published);

create policy "Administrators can manage opportunities"
on public.opportunities
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  beneficiary_id uuid not null references public.profiles (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  cover_note text not null default '',
  constraint applications_cover_note_length check (char_length(cover_note) <= 1500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (beneficiary_id, opportunity_id)
);

create index opportunities_published_deadline_idx
  on public.opportunities (application_deadline)
  where is_published;

create index applications_opportunity_id_idx
  on public.applications (opportunity_id);

alter table public.applications enable row level security;

revoke all on table public.applications from anon, authenticated;
grant select, insert, update on table public.applications to authenticated;

create policy "Beneficiaries and admins can read applications"
on public.applications
for select
to authenticated
using (
  beneficiary_id = (select auth.uid())
  or (select public.is_admin())
);

create policy "Beneficiaries can apply to published opportunities"
on public.applications
for insert
to authenticated
with check (
  beneficiary_id = (select auth.uid())
  and exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'beneficiary'
  )
  and exists (
    select 1
    from public.opportunities
    where id = opportunity_id
      and is_published
      and (
        application_deadline is null
        or application_deadline >= current_date
      )
  )
);

create policy "Administrators can update applications"
on public.applications
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger opportunities_updated_at
before update on public.opportunities
for each row
execute function public.set_updated_at();

create trigger applications_updated_at
before update on public.applications
for each row
execute function public.set_updated_at();
