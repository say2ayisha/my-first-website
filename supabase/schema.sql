-- ============================================================================
-- Supabase Schema for Atelier Surface E-Commerce & Admin Dashboard
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Central Website CMS State (Draft / Preview / Published: products, company info, pages, settings)
create table if not exists public.site_cms (
  id text primary key,
  published jsonb not null,
  draft jsonb not null,
  published_at timestamptz not null default now(),
  draft_updated_at timestamptz not null default now(),
  has_unpublished_changes boolean not null default false
);

-- 2. Published Products Mirror Table (synced automatically when Admin publishes changes)
create table if not exists public.products (
  id text primary key,
  slug text not null,
  name text not null,
  price numeric(12, 2) not null default 0,
  category text not null default '',
  availability text not null default 'available',
  featured boolean not null default true,
  featured_order integer not null default 1,
  image text not null default '',
  images jsonb not null default '[]'::jsonb,
  variants jsonb,
  collections jsonb not null default '[]'::jsonb,
  short_description text not null default '',
  updated_at timestamptz not null default now()
);

-- 3. Customer Orders
create table if not exists public.orders (
  order_id text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  payment_method text not null,
  payment_status text not null,
  order_status text not null default 'pending',
  subtotal numeric(12, 2) not null,
  shipping_charges numeric(12, 2) not null,
  total_amount numeric(12, 2) not null,
  currency text not null default 'INR',
  customer_email text not null,
  customer jsonb not null,
  items jsonb not null,
  tracking_number text,
  admin_notes text,
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_refund_id text
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_customer_email on public.orders (lower(customer_email));

-- 4. Customers Directory
create table if not exists public.customers (
  id text primary key,
  full_name text not null,
  email text not null unique,
  phone text not null default '',
  address_line1 text not null default '',
  address_line2 text default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_email on public.customers (lower(email));

-- 5. Customer Chat & Contact Enquiry Threads
create table if not exists public.chat_threads (
  thread_id text primary key,
  source text not null default 'live_chat',
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null default '',
  subject text not null default 'Website Live Chat Enquiry',
  status text not null default 'open',
  unread_by_admin boolean not null default true,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_chat_threads_updated_at on public.chat_threads (updated_at desc);

-- 6. Administrator Authentication Record (salted scrypt hash)
create table if not exists public.admin_auth (
  id text primary key,
  email text not null,
  salt text not null,
  password_hash text not null,
  using_default_password boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 7. Full Website Backup Snapshots
create table if not exists public.site_backups (
  id text primary key,
  label text not null,
  created_at timestamptz not null default now(),
  size_bytes integer not null default 0,
  payload jsonb not null
);

-- 8. Row-Level Security & Server-Side Service Role Grants
alter table public.site_cms enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.customers enable row level security;
alter table public.chat_threads enable row level security;
alter table public.admin_auth enable row level security;
alter table public.site_backups enable row level security;

-- Ensure service_role (and sb_secret keys) have full table & schema privileges
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all privileges on tables to service_role;
alter default privileges in schema public grant all privileges on sequences to service_role;

-- 9. Public Storage Bucket for Uploaded Product, Logo & Banner Images
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public Read Access for Media Bucket" on storage.objects;
create policy "Public Read Access for Media Bucket"
on storage.objects for select
using (bucket_id = 'media');
