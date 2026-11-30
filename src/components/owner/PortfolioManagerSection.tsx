import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../Toast';
import { formatDate, slugify } from '../../lib/utils';
import { PortfolioProject, PublishStatus } from '../../types/database';
import { MediaUploadInput } from './MediaUploadInput';
import { SafeImage } from '../SafeImage';

export function PortfolioManagerSection() {
  const { user } = useAuth();
  const { categories } = useSite();
  const { showToast } = useToast();

  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [galleryImagesText, setGalleryImagesText] = useState('');
  const [extraGalleryUrl, setExtraGalleryUrl] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState('');
  const [afterImageUrl, setAfterImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [saving, setSaving] = useState(false);

  const portfolioCategories = categories.filter((c) => c.section_type === 'portfolio');

  const loadProjects = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('portfolio_projects')
      .select('*, category:categories(*)')
      .order('updated_at', { ascending: false });
    setProjects((data || []) as PortfolioProject[]);
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setCategoryId(portfolioCategories[0]?.id || '');
    setCoverImageUrl('');
    setGalleryImagesText('');
    setExtraGalleryUrl('');
    setBeforeImageUrl('');
    setAfterImageUrl('');
    setVideoUrl('');
    setInstagramUrl('');
    setIsFeatured(false);
    setStatus('draft');
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (p: PortfolioProject) => {
    setEditing(p);
    setTitle(p.title);
    setDescription(p.description || '');
    setCategoryId(p.category_id || '');
    setCoverImageUrl(p.cover_image_url || '');
    setGalleryImagesText(Array.isArray(p.gallery_images) ? p.gallery_images.join('\n') : '');
    setExtraGalleryUrl('');
    setBeforeImageUrl(p.before_image_url || '');
    setAfterImageUrl(p.after_image_url || '');
    setVideoUrl(p.video_url || '');
    setInstagramUrl(p.instagram_url || '');
    setIsFeatured(Boolean(p.is_featured));
    setStatus(p.status);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !title.trim()) {
      showToast('Project title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const galleryImages = galleryImagesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        owner_id: user?.id || null,
        category_id: categoryId || null,
        title: title.trim(),
        slug: editing ? editing.slug : `${slugify(title)}-${Date.now().toString().slice(-4)}`,
        description: description.trim(),
        cover_image_url: coverImageUrl.trim() || null,
        gallery_images: galleryImages,
        before_image_url: beforeImageUrl.trim() || null,
        after_image_url: afterImageUrl.trim() || null,
        video_url: videoUrl.trim() || null,
        instagram_url: instagramUrl.trim() || null,
        is_featured: isFeatured,
        status,
        published_at:
          status === 'published'
            ? editing?.published_at || new Date().toISOString()
            : null,
      };

      const { error } = editing
        ? await supabase.from('portfolio_projects').update(payload).eq('id', editing.id)
        : await supabase.from('portfolio_projects').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      showToast(editing ? 'Project updated' : 'Project created', 'success');
      setFormOpen(false);
      await loadProjects();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    showToast('Project deleted', 'success');
  };

  const togglePublish = async (p: PortfolioProject) => {
    if (!supabase) return;
    const nextStatus: PublishStatus = p.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('portfolio_projects')
      .update({
        status: nextStatus,
        published_at: nextStatus === 'published' ? p.published_at || new Date().toISOString() : null,
      })
      .eq('id', p.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadProjects();
    showToast(nextStatus === 'published' ? 'Project published' : 'Moved to drafts', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">Portfolio Manager</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Upload photo edits, before-and-after showcases, AI artwork, and video projects.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#172033]">
              {editing ? 'Edit Portfolio Project' : 'New Portfolio Project'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              >
                <option value="">Uncategorized</option>
                {portfolioCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
            />
          </div>

          <MediaUploadInput
            label="Cover Image / Thumbnail"
            value={coverImageUrl}
            onChange={setCoverImageUrl}
            accept="image/*"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaUploadInput
              label="Before Image (Optional)"
              value={beforeImageUrl}
              onChange={setBeforeImageUrl}
              accept="image/*"
            />
            <MediaUploadInput
              label="After Image (Optional)"
              value={afterImageUrl}
              onChange={setAfterImageUrl}
              accept="image/*"
            />
          </div>

          <div className="space-y-2">
            <MediaUploadInput
              label="Upload Extra Gallery Image (adds to list below)"
              value={extraGalleryUrl}
              onChange={(url) => {
                if (url) {
                  setGalleryImagesText((prev) => (prev ? `${prev}\n${url}` : url));
                  setExtraGalleryUrl('');
                }
              }}
              accept="image/*"
            />
            <label className="block text-xs font-semibold text-[#172033]">
              Gallery Image URLs (one per line)
            </label>
            <textarea
              rows={3}
              value={galleryImagesText}
              onChange={(e) => setGalleryImagesText(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                Video URL (Optional)
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                Instagram Post URL (Optional)
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/p/..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E2E8F0]">
            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-[#172033] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded accent-[#6366F1]"
                />
                <span>Featured on Homepage</span>
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PublishStatus)}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-sm font-medium"
              >
                <option value="draft">Save as Draft</option>
                <option value="published">Publish Publicly</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2 text-sm font-semibold text-white"
              >
                {saving ? 'Saving...' : editing ? 'Update Project' : 'Save Project'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-6 text-sm text-[#64748B]">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
          No portfolio projects yet. Click &ldquo;Add Project&rdquo; to upload your first work.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                <SafeImage
                  src={p.cover_image_url}
                  alt={p.title}
                  fallbackLabel={p.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span>{p.category?.name || 'Uncategorized'}</span>
                    <span
                      className={`font-semibold ${
                        p.status === 'published' ? 'text-[#16A34A]' : 'text-[#64748B]'
                      }`}
                    >
                      {p.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#172033] mt-1 flex items-center gap-1.5">
                    <span className="truncate">{p.title}</span>
                    {p.is_featured && <Star className="h-3.5 w-3.5 text-[#6366F1] shrink-0" />}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 tabular-nums">
                    Updated {formatDate(p.updated_at)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className="text-xs font-semibold text-[#6366F1] hover:underline"
                  >
                    {p.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.title}`}
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#172033] hover:border-[#6366F1]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#DC2626] hover:bg-[#DC2626]/5"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
