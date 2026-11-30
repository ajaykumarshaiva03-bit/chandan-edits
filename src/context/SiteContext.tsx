import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ensureSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { sanitizeAssetUrl } from '../lib/utils';
import { Category, Profile, WebsiteSettings } from '../types/database';

interface SiteContextValue {
  settings: WebsiteSettings;
  ownerProfile: Profile | null;
  categories: Category[];
  loading: boolean;
  error: string | null;
  refreshSiteData: () => Promise<void>;
}

const DEFAULT_BIO =
  "Hi! I'm Chandan RV, an Influencer and Video Editor passionate about creativity, digital content, and visual storytelling. I create engaging videos, explore AI-powered photo editing, and share useful editing tips, creative prompts, and techniques.\n\nI work with tools like CapCut and VN to transform creative ideas into eye-catching content. Through CHANDAN EDITS, I aim to help creators learn editing, explore AI creativity, and make better social media content.";

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 'default',
  singleton_key: 'primary',
  site_title: 'CHANDAN EDITS',
  site_description:
    'CHANDAN EDITS by Chandan RV — Influencer & Video Editor sharing AI photo editing prompts, CapCut & VN video editing tips, and visual storytelling.',
  logo_url: null,
  favicon_url: null,
  contact_email: '',
  hero_kicker: 'CHANDAN EDITS · INFLUENCER & VIDEO EDITOR',
  hero_heading: 'Chandan RV',
  hero_subtext:
    "Hi! I'm Chandan RV, an Influencer and Video Editor passionate about creativity, digital content, and visual storytelling. I create engaging videos, explore AI-powered photo editing, and share useful editing tips, creative prompts, and techniques.",
  hero_image_url: '/assets/aistudio/image_bbe61e27.png',
  footer_description:
    'Creative portfolio, AI photo & video editing prompts, CapCut & VN templates, and visual storytelling by Chandan RV.',
  instagram_url: 'https://www.instagram.com/chandan_kannadiga_18?fqnt=MXd0ZTI3dXV1bmliNA==',
  youtube_url: 'https://www.youtube.com/@chandan_kannadadiga',
  social_links: [],
  created_at: '',
  updated_at: '',
};

const DEFAULT_OWNER_PROFILE: Profile = {
  id: 'default-owner',
  role: 'owner',
  full_name: 'Chandan RV',
  professional_title: 'Influencer & Video Editor',
  bio: DEFAULT_BIO,
  creative_journey: '',
  avatar_url: '/assets/aistudio/image_bbe61e27.png',
  skills: ['CapCut Editing', 'VN Video Editing', 'AI Photo Editing', 'Video Editing'],
  tools: ['CapCut', 'VN Video Editor'],
  experience: '',
  instagram_url: 'https://www.instagram.com/chandan_kannadiga_18?fqnt=MXd0ZTI3dXV1bmliNA==',
  youtube_url: 'https://www.youtube.com/@chandan_kannadadiga',
  social_links: [],
  location: 'Mysore, Karnataka, India',
  contact_email: '',
  show_contact_email: false,
  created_at: '',
  updated_at: '',
};

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SETTINGS,
  ownerProfile: DEFAULT_OWNER_PROFILE,
  categories: [],
  loading: false,
  error: null,
  refreshSiteData: async () => {},
});

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [ownerProfile, setOwnerProfile] = useState<Profile | null>(DEFAULT_OWNER_PROFILE);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const fetchSiteData = useCallback(async () => {
    const client = await ensureSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const [settingsRes, profileRes, categoriesRes] = await Promise.all([
        client.from('website_settings').select('*').eq('singleton_key', 'primary').maybeSingle(),
        client.from('profiles').select('*').eq('role', 'owner').limit(1).maybeSingle(),
        client.from('categories').select('*').order('sort_order', { ascending: true }),
      ]);

      if (settingsRes.data) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...settingsRes.data,
          site_title: settingsRes.data.site_title || DEFAULT_SETTINGS.site_title,
          contact_email: settingsRes.data.contact_email || DEFAULT_SETTINGS.contact_email,
          instagram_url: settingsRes.data.instagram_url || DEFAULT_SETTINGS.instagram_url,
          youtube_url: settingsRes.data.youtube_url || DEFAULT_SETTINGS.youtube_url,
          hero_subtext: settingsRes.data.hero_subtext || DEFAULT_SETTINGS.hero_subtext,
          hero_image_url: settingsRes.data.hero_image_url || DEFAULT_SETTINGS.hero_image_url,
          social_links: Array.isArray(settingsRes.data.social_links)
            ? settingsRes.data.social_links
            : [],
        });
      }

      if (profileRes.data) {
        const hasOwnerData = Boolean(
          profileRes.data.full_name?.trim() ||
            profileRes.data.bio?.trim() ||
            profileRes.data.professional_title?.trim() ||
            profileRes.data.avatar_url?.trim()
        );
        const merged = hasOwnerData
          ? profileRes.data
          : { ...DEFAULT_OWNER_PROFILE, id: profileRes.data.id, role: profileRes.data.role };
        const showEmail = Boolean(merged.show_contact_email);
        setOwnerProfile({
          ...merged,
          location: merged.location || '',
          contact_email: showEmail ? merged.contact_email || '' : '',
          show_contact_email: showEmail,
          skills: Array.isArray(merged.skills) ? merged.skills : [],
          tools: Array.isArray(merged.tools) ? merged.tools : [],
          social_links: Array.isArray(merged.social_links) ? merged.social_links : [],
        });
      } else {
        setOwnerProfile(DEFAULT_OWNER_PROFILE);
      }

      if (categoriesRes.data) {
        setCategories(categoriesRes.data as Category[]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load site configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSiteData();
  }, [fetchSiteData]);

  // Apply dynamic favicon when owner uploads one
  useEffect(() => {
    const safeFavicon = sanitizeAssetUrl(settings.favicon_url);
    if (!safeFavicon) return;

    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = safeFavicon;
  }, [settings.favicon_url]);

  return (
    <SiteContext.Provider
      value={{
        settings,
        ownerProfile,
        categories,
        loading,
        error,
        refreshSiteData: fetchSiteData,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
