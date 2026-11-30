-- ============================================================================
-- CHANDAN EDITS — Complete Supabase PostgreSQL Schema, RLS Policies & Storage
-- Strict Zero-Demo-Data Setup (Pre-seeds Category Taxonomies Only)
-- ============================================================================

create extension if not exists "pgcrypto";

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner', 'viewer')),
  full_name text not null default '',
  professional_title text not null default '',
  bio text not null default '',
  creative_journey text not null default '',
  avatar_url text,
  skills text[] not null default '{}',
  tools text[] not null default '{}',
  experience text not null default '',
  instagram_url text not null default '',
  youtube_url text not null default '',
  social_links jsonb not null default '[]'::jsonb,
  location text not null default '',
  contact_email text not null default '',
  show_contact_email boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper function to verify owner authorization securely in RLS
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'owner'
  )
  and lower(coalesce(auth.jwt() ->> 'email', '')) = 'chandanrvchandanrv@gmail.com';
$$;

-- Automatically link the authorized owner account (chandanrvchandanrv@gmail.com)
create or replace function public.handle_owner_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(coalesce(new.email, '')) = 'chandanrvchandanrv@gmail.com' then
    insert into public.profiles (
      id,
      role,
      full_name,
      professional_title,
      bio,
      avatar_url,
      skills,
      tools,
      instagram_url,
      youtube_url,
      location,
      contact_email,
      show_contact_email
    )
    values (
      new.id,
      'owner',
      'Chandan RV',
      'Influencer & Video Editor',
      E'Hi! I''m Chandan RV, an Influencer and Video Editor passionate about creativity, digital content, and visual storytelling. I create engaging videos, explore AI-powered photo editing, and share useful editing tips, creative prompts, and techniques.\n\nI work with tools like CapCut and VN to transform creative ideas into eye-catching content. Through CHANDAN EDITS, I aim to help creators learn editing, explore AI creativity, and make better social media content.',
      '/assets/aistudio/image_bbe61e27.png',
      array['CapCut Editing', 'VN Video Editing', 'AI Photo Editing', 'Video Editing'],
      array['CapCut', 'VN Video Editor'],
      'https://www.instagram.com/chandan_kannadiga_18?fqnt=MXd0ZTI3dXV1bmliNA==',
      'https://www.youtube.com/@chandan_kannadadiga',
      'Mysore, Karnataka, India',
      '',
      false
    )
    on conflict (id) do update set
      role = 'owner';
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_owner_profile on auth.users;
create trigger on_auth_user_created_owner_profile
  after insert on auth.users
  for each row execute function public.handle_owner_auth_user();

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  section_type text not null check (
    section_type in ('portfolio', 'instagram', 'ai_prompts', 'editing_tips', 'tutorials', 'templates')
  ),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (slug, section_type)
);

create index if not exists idx_categories_section on public.categories(section_type, sort_order);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. PORTFOLIO PROJECTS
-- ----------------------------------------------------------------------------
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  cover_image_url text,
  gallery_images jsonb not null default '[]'::jsonb,
  before_image_url text,
  after_image_url text,
  video_url text,
  instagram_url text,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_portfolio_status on public.portfolio_projects(status, published_at desc);
create index if not exists idx_portfolio_category on public.portfolio_projects(category_id);
create index if not exists idx_portfolio_featured on public.portfolio_projects(is_featured) where status = 'published';

create trigger trg_portfolio_updated_at
  before update on public.portfolio_projects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. INSTAGRAM POSTS
-- ----------------------------------------------------------------------------
create table if not exists public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  description text not null default '',
  thumbnail_url text,
  instagram_url text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_instagram_status on public.instagram_posts(status, published_at desc);
create index if not exists idx_instagram_category on public.instagram_posts(category_id);

create trigger trg_instagram_updated_at
  before update on public.instagram_posts
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. AI PROMPTS
-- ----------------------------------------------------------------------------
create table if not exists public.ai_prompts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  short_description text not null default '',
  prompt_text text not null,
  preview_image_url text,
  prompt_group text not null check (prompt_group in ('photo', 'video', 'image')),
  tutorial_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_prompts_group_status on public.ai_prompts(prompt_group, status, published_at desc);
create index if not exists idx_prompts_category on public.ai_prompts(category_id);

create trigger trg_ai_prompts_updated_at
  before update on public.ai_prompts
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. EDITING TIPS
-- ----------------------------------------------------------------------------
create table if not exists public.editing_tips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  content text not null default '',
  steps jsonb not null default '[]'::jsonb,
  thumbnail_url text,
  screenshots jsonb not null default '[]'::jsonb,
  video_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tips_status on public.editing_tips(status, published_at desc);
create index if not exists idx_tips_category on public.editing_tips(category_id);

create trigger trg_editing_tips_updated_at
  before update on public.editing_tips
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. TUTORIALS
-- ----------------------------------------------------------------------------
create table if not exists public.tutorials (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  content text not null default '',
  thumbnail_url text,
  video_url text,
  platform text not null default 'youtube' check (platform in ('youtube', 'instagram', 'guide')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tutorials_status on public.tutorials(status, published_at desc);
create index if not exists idx_tutorials_category on public.tutorials(category_id);

create trigger trg_tutorials_updated_at
  before update on public.tutorials
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. TEMPLATES (CapCut & VN)
-- ----------------------------------------------------------------------------
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  platform text not null check (platform in ('capcut', 'vn')),
  title text not null,
  description text not null default '',
  thumbnail_url text,
  template_url text not null,
  tutorial_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_templates_platform_status on public.templates(platform, status, published_at desc);
create index if not exists idx_templates_category on public.templates(category_id);

create trigger trg_templates_updated_at
  before update on public.templates
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. MEDIA LIBRARY
-- ----------------------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  uploaded_by uuid references public.profiles(id) on delete set null,
  file_name text not null,
  file_path text not null unique,
  public_url text not null,
  mime_type text not null,
  file_size bigint not null default 0,
  media_type text not null check (media_type in ('image', 'video')),
  alt_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_media_created on public.media(created_at desc);

create trigger trg_media_updated_at
  before update on public.media
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. WEBSITE SETTINGS (Singleton Configuration Row)
-- ----------------------------------------------------------------------------
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key text not null unique default 'primary' check (singleton_key = 'primary'),
  site_title text not null default 'CHANDAN EDITS',
  site_description text not null default '',
  logo_url text,
  favicon_url text,
  contact_email text not null default '',
  hero_kicker text not null default 'CREATIVE CONTENT CREATOR',
  hero_heading text not null default 'Transform Your Creativity Into Reality.',
  hero_subtext text not null default '',
  hero_image_url text,
  footer_description text not null default '',
  instagram_url text not null default '',
  youtube_url text not null default '',
  social_links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_website_settings_updated_at
  before update on public.website_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 11. CONTACT MESSAGES
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_messages_read_created on public.contact_messages(is_read, created_at desc);

create trigger trg_contact_messages_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.instagram_posts enable row level security;
alter table public.ai_prompts enable row level security;
alter table public.editing_tips enable row level security;
alter table public.tutorials enable row level security;
alter table public.templates enable row level security;
alter table public.media enable row level security;
alter table public.website_settings enable row level security;
alter table public.contact_messages enable row level security;

-- PROFILES policies (Strictly read-only for public visitors; only authorized owner can modify)
create policy "Public can view owner profile"
  on public.profiles for select
  using (role = 'owner' or auth.uid() = id);

create policy "Owner can insert own profile"
  on public.profiles for insert
  with check (public.is_owner() and id = auth.uid() and role = 'owner');

create policy "Owner can update own profile"
  on public.profiles for update
  using (public.is_owner() and id = auth.uid())
  with check (public.is_owner() and id = auth.uid() and role = 'owner');

create policy "Owner can delete own profile"
  on public.profiles for delete
  using (public.is_owner() and id = auth.uid());

-- Table-level permissions (Row Level Security enforces row & owner authorization)
grant usage on schema public to anon, authenticated;
grant select on
  public.profiles,
  public.website_settings,
  public.categories,
  public.portfolio_projects,
  public.instagram_posts,
  public.ai_prompts,
  public.editing_tips,
  public.tutorials,
  public.templates
to anon;
grant insert on public.contact_messages to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Defense-in-depth: explicitly revoke anonymous mutations on profile, settings, and content tables
revoke insert, update, delete on public.profiles from anon;
revoke insert, update, delete on public.website_settings from anon;
revoke insert, update, delete on public.categories from anon;
revoke insert, update, delete on public.portfolio_projects from anon;
revoke insert, update, delete on public.instagram_posts from anon;
revoke insert, update, delete on public.ai_prompts from anon;
revoke insert, update, delete on public.editing_tips from anon;
revoke insert, update, delete on public.tutorials from anon;
revoke insert, update, delete on public.templates from anon;
revoke insert, update, delete on public.media from anon;

-- CATEGORIES policies
create policy "Public can read categories"
  on public.categories for select
  using (true);

create policy "Owner can manage categories"
  on public.categories for all
  using (public.is_owner())
  with check (public.is_owner());

-- PORTFOLIO PROJECTS policies
create policy "Public can read published portfolio projects"
  on public.portfolio_projects for select
  using (status = 'published' or public.is_owner());

create policy "Owner can manage portfolio projects"
  on public.portfolio_projects for all
  using (public.is_owner())
  with check (public.is_owner());

-- INSTAGRAM POSTS policies
create policy "Public can read published instagram posts"
  on public.instagram_posts for select
  using (status = 'published' or public.is_owner());

create policy "Owner can manage instagram posts"
  on public.instagram_posts for all
  using (public.is_owner())
  with check (public.is_owner());

-- AI PROMPTS policies
create policy "Public can read published ai prompts"
  on public.ai_prompts for select
  using (status = 'published' or public.is_owner());

create policy "Owner can manage ai prompts"
  on public.ai_prompts for all
  using (public.is_owner())
  with check (public.is_owner());

-- EDITING TIPS policies
create policy "Public can read published editing tips"
  on public.editing_tips for select
  using (status = 'published' or public.is_owner());

create policy "Owner can manage editing tips"
  on public.editing_tips for all
  using (public.is_owner())
  with check (public.is_owner());

-- TUTORIALS policies
create policy "Public can read published tutorials"
  on public.tutorials for select
  using (status = 'published' or public.is_owner());

create policy "Owner can manage tutorials"
  on public.tutorials for all
  using (public.is_owner())
  with check (public.is_owner());

-- TEMPLATES policies
create policy "Public can read published templates"
  on public.templates for select
  using (status = 'published' or public.is_owner());

create policy "Owner can manage templates"
  on public.templates for all
  using (public.is_owner())
  with check (public.is_owner());

-- MEDIA policies (owner only for listing/mutations; public uses storage public URLs)
create policy "Owner can manage media records"
  on public.media for all
  using (public.is_owner())
  with check (public.is_owner());

-- WEBSITE SETTINGS policies
create policy "Public can read website settings"
  on public.website_settings for select
  using (true);

create policy "Owner can manage website settings"
  on public.website_settings for all
  using (public.is_owner())
  with check (public.is_owner());

-- CONTACT MESSAGES policies
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  with check (
    char_length(trim(name)) between 2 and 120
    and char_length(trim(email)) between 5 and 200
    and char_length(trim(subject)) between 2 and 200
    and char_length(trim(message)) between 5 and 5000
  );

create policy "Owner can read and manage contact messages"
  on public.contact_messages for select
  using (public.is_owner());

create policy "Owner can update contact messages"
  on public.contact_messages for update
  using (public.is_owner())
  with check (public.is_owner());

create policy "Owner can delete contact messages"
  on public.contact_messages for delete
  using (public.is_owner());

-- ============================================================================
-- SUPABASE STORAGE BUCKET & POLICIES ('media')
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'image/x-icon',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
)
on conflict (id) do nothing;

create policy "Public can view media bucket objects"
  on storage.objects for select
  using (bucket_id = 'media');

create policy "Owner can upload media objects"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_owner());

create policy "Owner can update media objects"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_owner())
  with check (bucket_id = 'media' and public.is_owner());

create policy "Owner can delete media objects"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_owner());

-- ============================================================================
-- INITIAL SEED: DEFAULT CATEGORIES & OWNER BRAND SETTINGS ONLY (ZERO SAMPLE CONTENT)
-- ============================================================================
insert into public.website_settings (
  singleton_key,
  site_title,
  hero_kicker,
  hero_heading,
  contact_email,
  instagram_url,
  youtube_url
)
values (
  'primary',
  'CHANDAN EDITS',
  'INFLUENCER & VIDEO EDITOR',
  'Chandan RV',
  '',
  'https://www.instagram.com/chandan_kannadiga_18?fqnt=MXd0ZTI3dXV1bmliNA==',
  'https://www.youtube.com/@chandan_kannadadiga'
)
on conflict (singleton_key) do nothing;

insert into public.categories (name, slug, section_type, sort_order) values
  -- Portfolio
  ('Photo Editing', 'photo-editing', 'portfolio', 1),
  ('Before & After', 'before-after', 'portfolio', 2),
  ('AI Generated Art', 'ai-generated-art', 'portfolio', 3),
  ('Video Editing', 'video-editing', 'portfolio', 4),
  ('Reels Thumbnails', 'reels-thumbnails', 'portfolio', 5),
  ('Graphic Design', 'graphic-design', 'portfolio', 6),
  ('Special Effects', 'special-effects', 'portfolio', 7),
  -- Instagram
  ('Instagram Reels', 'instagram-reels', 'instagram', 1),
  ('Instagram Posts', 'instagram-posts', 'instagram', 2),
  ('Editing Tutorials', 'editing-tutorials', 'instagram', 3),
  ('AI Prompt Posts', 'ai-prompt-posts', 'instagram', 4),
  ('Before & After', 'before-after', 'instagram', 5),
  ('Viral Editing Tips', 'viral-editing-tips', 'instagram', 6),
  -- AI Prompts
  ('AI Photo Editing Prompts', 'ai-photo-editing-prompts', 'ai_prompts', 1),
  ('AI Image Generation Prompts', 'ai-image-generation-prompts', 'ai_prompts', 2),
  ('AI Video Generation Prompts', 'ai-video-generation-prompts', 'ai_prompts', 3),
  ('Trending AI Prompts', 'trending-ai-prompts', 'ai_prompts', 4),
  ('Cinematic Prompts', 'cinematic-prompts', 'ai_prompts', 5),
  ('Portrait Editing Prompts', 'portrait-editing-prompts', 'ai_prompts', 6),
  ('Creative Transformation Prompts', 'creative-transformation-prompts', 'ai_prompts', 7),
  -- Editing Tips
  ('Instagram Reels Editing', 'instagram-reels-editing', 'editing_tips', 1),
  ('CapCut Editing', 'capcut-editing', 'editing_tips', 2),
  ('VN Editing', 'vn-editing', 'editing_tips', 3),
  ('Photo Editing', 'photo-editing', 'editing_tips', 4),
  ('Video Editing', 'video-editing', 'editing_tips', 5),
  ('AI Editing', 'ai-editing', 'editing_tips', 6),
  ('Mobile Editing Tricks', 'mobile-editing-tricks', 'editing_tips', 7),
  ('Cinematic Editing', 'cinematic-editing', 'editing_tips', 8),
  -- Tutorials
  ('YouTube Tutorials', 'youtube-tutorials', 'tutorials', 1),
  ('Instagram Tutorials', 'instagram-tutorials', 'tutorials', 2),
  ('Step-by-Step Guides', 'step-by-step-guides', 'tutorials', 3),
  ('Photo Tutorials', 'photo-tutorials', 'tutorials', 4),
  ('Video Editing Tutorials', 'video-editing-tutorials', 'tutorials', 5),
  ('AI Tools Tutorials', 'ai-tools-tutorials', 'tutorials', 6),
  -- Templates
  ('CapCut Reels', 'capcut-reels', 'templates', 1),
  ('CapCut Velocity', 'capcut-velocity', 'templates', 2),
  ('CapCut Cinematic', 'capcut-cinematic', 'templates', 3),
  ('VN Reels', 'vn-reels', 'templates', 4),
  ('VN Transitions', 'vn-transitions', 'templates', 5),
  ('VN Color Grading', 'vn-color-grading', 'templates', 6)
on conflict (slug, section_type) do nothing;

-- Backfill owner profile automatically if chandanrvchandanrv@gmail.com already exists in auth.users
insert into public.profiles (
  id,
  role,
  full_name,
  professional_title,
  bio,
  avatar_url,
  skills,
  tools,
  instagram_url,
  youtube_url,
  location,
  contact_email,
  show_contact_email
)
select
  u.id,
  'owner',
  'Chandan RV',
  'Influencer & Video Editor',
  E'Hi! I''m Chandan RV, an Influencer and Video Editor passionate about creativity, digital content, and visual storytelling. I create engaging videos, explore AI-powered photo editing, and share useful editing tips, creative prompts, and techniques.\n\nI work with tools like CapCut and VN to transform creative ideas into eye-catching content. Through CHANDAN EDITS, I aim to help creators learn editing, explore AI creativity, and make better social media content.',
  '/assets/aistudio/image_bbe61e27.png',
  array['CapCut Editing', 'VN Video Editing', 'AI Photo Editing', 'Video Editing'],
  array['CapCut', 'VN Video Editor'],
  'https://www.instagram.com/chandan_kannadiga_18?fqnt=MXd0ZTI3dXV1bmliNA==',
  'https://www.youtube.com/@chandan_kannadadiga',
  'Mysore, Karnataka, India',
  '',
  false
from auth.users u
where lower(u.email) = 'chandanrvchandanrv@gmail.com'
on conflict (id) do update set role = 'owner';
