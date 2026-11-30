import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../Toast';
import { MediaUploadInput } from './MediaUploadInput';
import { SocialLink } from '../../types/database';

export function WebsiteSettingsSection() {
  const { settings, refreshSiteData } = useSite();
  const { showToast } = useToast();

  const [siteTitle, setSiteTitle] = useState('CHANDAN EDITS');
  const [siteDescription, setSiteDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [heroKicker, setHeroKicker] = useState('CREATIVE CONTENT CREATOR');
  const [heroHeading, setHeroHeading] = useState('Transform Your Creativity Into Reality.');
  const [heroSubtext, setHeroSubtext] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [footerDescription, setFooterDescription] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSiteTitle(settings.site_title || 'CHANDAN EDITS');
    setSiteDescription(settings.site_description || '');
    setLogoUrl(settings.logo_url || '');
    setFaviconUrl(settings.favicon_url || '');
    setContactEmail(settings.contact_email || '');
    setInstagramUrl(settings.instagram_url || '');
    setYoutubeUrl(settings.youtube_url || '');
    setHeroKicker(settings.hero_kicker || 'CREATIVE CONTENT CREATOR');
    setHeroHeading(settings.hero_heading || 'Transform Your Creativity Into Reality.');
    setHeroSubtext(settings.hero_subtext || '');
    setHeroImageUrl(settings.hero_image_url || '');
    setFooterDescription(settings.footer_description || '');
    setSocialLinks(settings.social_links || []);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setSaving(true);
    try {
      const cleanedLinks = socialLinks.filter((l) => l.label.trim() && l.url.trim());

      const { error } = await supabase
        .from('website_settings')
        .upsert(
          {
            singleton_key: 'primary',
            site_title: siteTitle.trim() || 'CHANDAN EDITS',
            site_description: siteDescription.trim(),
            logo_url: logoUrl.trim() || null,
            favicon_url: faviconUrl.trim() || null,
            contact_email: contactEmail.trim(),
            instagram_url: instagramUrl.trim(),
            youtube_url: youtubeUrl.trim(),
            hero_kicker: heroKicker.trim() || 'CREATIVE CONTENT CREATOR',
            hero_heading: heroHeading.trim() || 'Transform Your Creativity Into Reality.',
            hero_subtext: heroSubtext.trim(),
            hero_image_url: heroImageUrl.trim() || null,
            footer_description: footerDescription.trim(),
            social_links: cleanedLinks,
          },
          { onConflict: 'singleton_key' }
        );

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      await refreshSiteData();
      showToast('Website settings updated successfully', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">Website Settings</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Customize branding, hero content, footer text, and contact links.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-5">
        <h2 className="font-display text-base font-bold text-[#172033]">Brand &amp; SEO</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Website Title
            </label>
            <input
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Contact Email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="hello@example.com"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172033] mb-1.5">
            Website Meta Description
          </label>
          <textarea
            rows={2}
            value={siteDescription}
            onChange={(e) => setSiteDescription(e.target.value)}
            placeholder="Describe your creative brand for search engines..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MediaUploadInput
            label="Website Logo"
            value={logoUrl}
            onChange={setLogoUrl}
            accept="image/*"
          />
          <MediaUploadInput
            label="Favicon"
            value={faviconUrl}
            onChange={setFaviconUrl}
            accept="image/*"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-5">
        <h2 className="font-display text-base font-bold text-[#172033]">Homepage Hero Section</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Introduction Label
            </label>
            <input
              type="text"
              value={heroKicker}
              onChange={(e) => setHeroKicker(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Hero Heading
            </label>
            <input
              type="text"
              value={heroHeading}
              onChange={(e) => setHeroHeading(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172033] mb-1.5">
            Hero Short Introduction
          </label>
          <textarea
            rows={3}
            value={heroSubtext}
            onChange={(e) => setHeroSubtext(e.target.value)}
            placeholder="Introduce yourself and what visitors can explore..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          />
        </div>

        <MediaUploadInput
          label="Hero Right-Column Owner Portrait"
          value={heroImageUrl}
          onChange={setHeroImageUrl}
          accept="image/*"
        />
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-5">
        <h2 className="font-display text-base font-bold text-[#172033]">
          Footer &amp; Social Media Links
        </h2>

        <div>
          <label className="block text-xs font-semibold text-[#172033] mb-1.5">
            Footer Description
          </label>
          <textarea
            rows={2}
            value={footerDescription}
            onChange={(e) => setFooterDescription(e.target.value)}
            placeholder="Short brand summary displayed in the website footer..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Instagram URL
            </label>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              YouTube URL
            </label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#172033]">Other Social Links</label>
            <button
              type="button"
              onClick={() => setSocialLinks((prev) => [...prev, { label: '', url: '' }])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6366F1]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Link</span>
            </button>
          </div>
          {socialLinks.map((link, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                  )
                }
                placeholder="Label"
                className="sm:w-40 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm"
              />
              <input
                type="url"
                value={link.url}
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item))
                  )
                }
                placeholder="https://..."
                className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => setSocialLinks((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="Remove social link"
                className="p-2 rounded-xl border border-[#E2E8F0] text-[#DC2626]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
