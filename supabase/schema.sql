-- ArtificialGate MVP Schema
-- Run this in Supabase SQL Editor (supabase.com → project → SQL Editor)

-- ─────────────────────────────────────────
-- EXTENSIONS
-- ─────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────
create table if not exists profiles (
  id            uuid primary key default uuid_generate_v4(),
  email         text unique not null,
  display_name  text,
  first_name    text,
  last_name     text,
  avatar_url    text,
  role          text default 'user',
  is_admin      boolean default false,
  style_context text,
  style_context_summary text,
  onboarding_complete boolean default false,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ─────────────────────────────────────────
-- PREFERENCES
-- ─────────────────────────────────────────
create table if not exists preferences (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references profiles(id) on delete cascade,
  theme         text default 'light' check (theme in ('light', 'dark')),
  language      text default 'he'   check (language in ('he', 'en')),
  animations_enabled boolean default true,
  updated_at    timestamptz default now(),
  unique (user_id)
);

-- ─────────────────────────────────────────
-- CATEGORIES
-- ─────────────────────────────────────────
create table if not exists categories (
  id            uuid primary key default uuid_generate_v4(),
  slug          text unique not null,
  name          text not null,
  name_en       text,
  sort_order    integer default 0,
  is_active     boolean default true,
  created_at    timestamptz default now()
);

-- Seed a default category
insert into categories (slug, name, name_en, sort_order)
values ('general', 'כללי', 'General', 0)
on conflict (slug) do nothing;

-- ─────────────────────────────────────────
-- TEMPLATES
-- ─────────────────────────────────────────
create table if not exists templates (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references profiles(id) on delete set null,
  title           text not null,
  description     text default '',
  slug            text,
  category        text default 'כללי',
  category_id     uuid references categories(id) on delete set null,
  icon_key        text default 'FileText',
  base_prompt     text not null default '',
  variables       jsonb default '[]',
  target_roles    jsonb default '[]',
  output_settings jsonb default '{}',
  is_public       boolean default false,
  visibility      text default 'private' check (visibility in ('public', 'private')),
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create index if not exists idx_templates_user_id   on templates(user_id);
create index if not exists idx_templates_visibility on templates(visibility);
create index if not exists idx_templates_category_id on templates(category_id);

-- ─────────────────────────────────────────
-- GENERATION HISTORY
-- ─────────────────────────────────────────
create table if not exists generation_history (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references profiles(id) on delete cascade,
  template_id     uuid references templates(id) on delete set null,
  template_title  text,
  prompt          text not null,
  output          text not null default '',
  image_url       text,
  request_id      text unique,
  created_at      timestamptz default now()
);

create index if not exists idx_history_user_id on generation_history(user_id);
create index if not exists idx_history_created_at on generation_history(created_at desc);

-- ─────────────────────────────────────────
-- OUTPUT INSTRUCTION CATALOG (admin-managed)
-- ─────────────────────────────────────────
create table if not exists output_instruction_catalog (
  id          uuid primary key default uuid_generate_v4(),
  catalog     jsonb not null default '{}',
  updated_at  timestamptz default now(),
  updated_by  uuid references profiles(id) on delete set null
);

-- ─────────────────────────────────────────
-- SYSTEM PROMPTS (admin-managed)
-- ─────────────────────────────────────────
create table if not exists system_prompts (
  id          uuid primary key default uuid_generate_v4(),
  text_prompt text default '',
  image_prompt text default '',
  updated_at  timestamptz default now(),
  updated_by  uuid references profiles(id) on delete set null
);

insert into system_prompts (text_prompt, image_prompt)
values ('', '')
on conflict do nothing;

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────

-- profiles: users can read/update their own row
alter table profiles enable row level security;
create policy "profiles: own read"   on profiles for select using (true);
create policy "profiles: own update" on profiles for update using (auth.uid()::text = id::text);

-- preferences: own only
alter table preferences enable row level security;
create policy "preferences: own"     on preferences for all using (auth.uid()::text = user_id::text);

-- categories: all read, admins write
alter table categories enable row level security;
create policy "categories: all read" on categories for select using (true);
create policy "categories: admin write" on categories for all
  using (exists (select 1 from profiles p where p.id::text = auth.uid()::text and p.is_admin = true));

-- templates: public read or own
alter table templates enable row level security;
create policy "templates: public read" on templates for select using (visibility = 'public' or user_id::text = auth.uid()::text);
create policy "templates: own write"   on templates for all using (user_id::text = auth.uid()::text);

-- history: own only
alter table generation_history enable row level security;
create policy "history: own" on generation_history for all using (user_id::text = auth.uid()::text);

-- output_instruction_catalog: all read, admins write
alter table output_instruction_catalog enable row level security;
create policy "catalog: all read" on output_instruction_catalog for select using (true);
create policy "catalog: admin write" on output_instruction_catalog for all
  using (exists (select 1 from profiles p where p.id::text = auth.uid()::text and p.is_admin = true));

-- system_prompts: all read, admins write
alter table system_prompts enable row level security;
create policy "system_prompts: all read" on system_prompts for select using (true);
create policy "system_prompts: admin write" on system_prompts for all
  using (exists (select 1 from profiles p where p.id::text = auth.uid()::text and p.is_admin = true));
