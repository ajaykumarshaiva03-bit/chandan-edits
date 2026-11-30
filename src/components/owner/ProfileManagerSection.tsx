import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../Toast';
import { MediaUploadInput } from './MediaUploadInput';
import { SocialLink } from '../../types/database';

export function ProfileManagerSection() {
  const { user, isOwner } = useAuth();
  const { ownerProfile, refreshSiteData } = useSite();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [professionalTitle, setProfessionalTitle] = useState('');
  const [bio, setBio] = useState('');
  const [creativeJourney, setCreativeJourney] = useState('');
  const [experience, setExperience] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [toolsText, setToolsText] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [location, setLocation] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [showContactEmail, setShowContactEmail] = useState(false);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const applyProfile = (profile: typeof ownerProfile) => {
      if (!profile) return;
      setFullName(profile.full_name || '');
      setProfessionalTitle(profile.professional_title || '');
      setBio(profile.bio || '');
      setCreativeJourney(profile.creative_journey || '');
      setExperience(profile.experience || '');
      setAvatarUrl(profile.avatar_url || '');
      setSkillsText((profile.skills || []).join(', '));
      setToolsText((profile.tools || []).join(', '));
      setInstagramUrl(profile.instagram_url || '');
      setYoutubeUrl(profile.youtube_url || '');
      setLocation(profile.location || '');
      setContactEmail(profile.contact_email || '');
      setShowContactEmail(Boolean(profile.show_contact_email));
      setSocialLinks(profile.social_links || []);
    };

    applyProfile(ownerProfile);

    if (supabase && user && isOwner) {
      supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data && (data.full_name?.trim() || data.bio?.trim() || data.professional_title?.trim() || data.avatar_url?.trim())) {
            applyProfile(data);
          }
        });
    }
  }, [ownerProfile, user, isOwner]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !isOwner) {
      showToast('Owner authorization required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const tools = toolsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const cleanedLinks = socialLinks.filter((l) => l.label.trim() && l.url.trim());

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          professional_title: professionalTitle.trim(),
          bio: bio.trim(),
          creative_journey: creativeJourney.trim(),
          experience: experience.trim(),
          avatar_url: avatarUrl.trim() || null,
          skills,
          tools,
          instagram_url: instagramUrl.trim(),
          youtube_url: youtubeUrl.trim(),
          location: location.trim(),
          contact_email: contactEmail.trim(),
          show_contact_email: showContactEmail,
          social_links: cleanedLinks,
        })
        .eq('id', user.id);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      await refreshSiteData();
      showToast('Creator profile updated successfully', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">Edit Profile</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage your public creator identity on the Homepage and About Chandan page.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-5">
        <MediaUploadInput
          label="Profile Picture"
          value={avatarUrl}
          onChange={setAvatarUrl}
          accept="image/*"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Chandan RV"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Professional Title
            </label>
            <input
              type="text"
              value={professionalTitle}
              onChange={(e) => setProfessionalTitle(e.target.value)}
              placeholder="Influencer & Video Editor"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172033] mb-1.5">About Me</label>
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write your public About Me introduction..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172033] mb-1.5">
            Creative Journey (About Page)
          </label>
          <textarea
            rows={4}
            value={creativeJourney}
            onChange={(e) => setCreativeJourney(e.target.value)}
            placeholder="Share your creative background and workflow..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Skills (comma separated)
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Color Grading, Reels Editing, AI Prompting"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Editing Tools Used (comma separated)
            </label>
            <input
              type="text"
              value={toolsText}
              onChange={(e) => setToolsText(e.target.value)}
              placeholder="CapCut, VN Editor, Lightroom, Photoshop"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Mysore, Karnataka, India"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Experience</label>
            <input
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="e.g., Reels & AI visual storytelling"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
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
              placeholder="https://www.instagram.com/..."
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
              placeholder="https://www.youtube.com/..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Business Email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="public-contact@example.com"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <label className="inline-flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-semibold text-[#172033] cursor-pointer">
            <input
              type="checkbox"
              checked={showContactEmail}
              onChange={(e) => setShowContactEmail(e.target.checked)}
              className="rounded accent-[#6366F1]"
            />
            <span>Publish business email on public profile</span>
          </label>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#172033]">Additional Social Links</label>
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
                placeholder="Platform name"
                className="sm:w-44 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm"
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
                aria-label="Remove link"
                className="p-2 rounded-xl border border-[#E2E8F0] text-[#DC2626] hover:bg-[#DC2626]/5"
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
