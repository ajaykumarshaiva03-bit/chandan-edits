export type PublishStatus = 'draft' | 'published';

export type CategorySectionType =
  | 'portfolio'
  | 'instagram'
  | 'ai_prompts'
  | 'editing_tips'
  | 'tutorials'
  | 'templates';

export type PromptGroup = 'photo' | 'video' | 'image';
export type TemplatePlatform = 'capcut' | 'vn';
export type TutorialPlatform = 'youtube' | 'instagram' | 'guide';

export interface SocialLink {
  label: string;
  url: string;
}

export interface Profile {
  id: string;
  role: 'owner' | 'viewer';
  full_name: string;
  professional_title: string;
  bio: string;
  creative_journey: string;
  avatar_url: string | null;
  skills: string[];
  tools: string[];
  experience: string;
  instagram_url: string;
  youtube_url: string;
  social_links: SocialLink[];
  location: string;
  contact_email: string;
  show_contact_email: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  section_type: CategorySectionType;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PortfolioProject {
  id: string;
  owner_id: string | null;
  category_id: string | null;
  category?: Category | null;
  title: string;
  slug: string;
  description: string;
  cover_image_url: string | null;
  gallery_images: string[];
  before_image_url: string | null;
  after_image_url: string | null;
  video_url: string | null;
  instagram_url: string | null;
  is_featured: boolean;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InstagramPost {
  id: string;
  owner_id: string | null;
  category_id: string | null;
  category?: Category | null;
  title: string;
  description: string;
  thumbnail_url: string | null;
  instagram_url: string;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AIPrompt {
  id: string;
  owner_id: string | null;
  category_id: string | null;
  category?: Category | null;
  title: string;
  slug: string;
  short_description: string;
  prompt_text: string;
  preview_image_url: string | null;
  prompt_group: PromptGroup;
  tutorial_url: string | null;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TipStep {
  title: string;
  description: string;
  image_url?: string;
}

export interface EditingTip {
  id: string;
  owner_id: string | null;
  category_id: string | null;
  category?: Category | null;
  title: string;
  slug: string;
  description: string;
  content: string;
  steps: TipStep[];
  thumbnail_url: string | null;
  screenshots: string[];
  video_url: string | null;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Tutorial {
  id: string;
  owner_id: string | null;
  category_id: string | null;
  category?: Category | null;
  title: string;
  slug: string;
  description: string;
  content: string;
  thumbnail_url: string | null;
  video_url: string | null;
  platform: TutorialPlatform;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TemplateItem {
  id: string;
  owner_id: string | null;
  category_id: string | null;
  category?: Category | null;
  platform: TemplatePlatform;
  title: string;
  description: string;
  thumbnail_url: string | null;
  template_url: string;
  tutorial_url: string | null;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaItem {
  id: string;
  uploaded_by: string | null;
  file_name: string;
  file_path: string;
  public_url: string;
  mime_type: string;
  file_size: number;
  media_type: 'image' | 'video';
  alt_text: string;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettings {
  id: string;
  singleton_key: string;
  site_title: string;
  site_description: string;
  logo_url: string | null;
  favicon_url: string | null;
  contact_email: string;
  hero_kicker: string;
  hero_heading: string;
  hero_subtext: string;
  hero_image_url: string | null;
  footer_description: string;
  instagram_url: string;
  youtube_url: string;
  social_links: SocialLink[];
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}
