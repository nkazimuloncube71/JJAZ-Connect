create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  currency text not null default 'USD'
    check (currency in ('USD', 'ZWG')),
  image_path text,
  is_published boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_length
    check (char_length(btrim(name)) between 1 and 120),
  constraint products_description_length
    check (char_length(description) <= 2000),
  constraint products_category_length
    check (char_length(category) <= 80)
);

create index products_published_created_idx
  on public.products (created_at desc)
  where is_published;

create trigger products_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

alter table public.products enable row level security;

revoke all on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

create policy "Published products are visible to visitors"
on public.products
for select
to anon, authenticated
using (is_published);

create policy "Administrators can manage products"
on public.products
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products (id) on delete set null,
  contact_name text not null,
  email text not null,
  phone text,
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  constraint enquiries_contact_name_length
    check (char_length(btrim(contact_name)) between 1 and 120),
  constraint enquiries_email_length
    check (char_length(btrim(email)) between 3 and 320),
  constraint enquiries_email_contains_at
    check (position('@' in btrim(email)) > 1),
  constraint enquiries_phone_length
    check (phone is null or char_length(phone) <= 40),
  constraint enquiries_message_length
    check (char_length(btrim(message)) between 1 and 2000)
);

create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_product_id_idx on public.enquiries (product_id);

alter table public.enquiries enable row level security;

revoke all on table public.enquiries from anon, authenticated;
grant insert (product_id, contact_name, email, phone, message)
  on table public.enquiries to anon, authenticated;
grant select on table public.enquiries to authenticated;
grant update (status) on table public.enquiries to authenticated;

create policy "Visitors can submit enquiries for published products"
on public.enquiries
for insert
to anon, authenticated
with check (
  status = 'new'
  and exists (
    select 1
    from public.products
    where id = product_id
      and is_published
  )
);

create policy "Administrators can review enquiries"
on public.enquiries
for select
to authenticated
using ((select public.is_admin()));

create policy "Administrators can update enquiry status"
on public.enquiries
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'marketplace-products',
  'marketplace-products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Visitors can view marketplace product images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'marketplace-products');

create policy "Administrators can upload marketplace product images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'marketplace-products'
  and (select public.is_admin())
);

create policy "Administrators can update marketplace product images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'marketplace-products'
  and (select public.is_admin())
)
with check (
  bucket_id = 'marketplace-products'
  and (select public.is_admin())
);

create policy "Administrators can delete marketplace product images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'marketplace-products'
  and (select public.is_admin())
);
