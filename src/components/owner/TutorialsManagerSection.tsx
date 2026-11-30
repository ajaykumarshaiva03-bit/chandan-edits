import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../Toast';
import { formatDate, slugify } from '../../lib/utils';
import { PublishStatus, Tutorial, TutorialPlatform } from '../../types/database';
import { MediaUploadInput } from './MediaUploadInput';
import { SafeImage } from '../SafeImage';

export function TutorialsManagerSection() {
  const { user } = useAuth();
  const { categories } = useSite();
  const { showToast } = useToast();

  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Tutorial | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [platform, setPlatform] = useState<TutorialPlatform>('youtube');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [saving, setSaving] = useState(false);

  const tutorialCategories = categories.filter((c) => c.section_type === 'tutorials');

  const loadTutorials = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('tutorials')
      .select('*, category:categories(*)')
      .order('updated_at', { ascending: false });
    setTutorials((data || []) as Tutorial[]);
    setLoading(false);
  };

  useEffect(() => {
    loadTutorials();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setContent('');
    setThumbnailUrl('');
    setVideoUrl('');
    setPlatform('youtube');
    setCategoryId(tutorialCategories[0]?.id || '');
    setStatus('draft');
    setFormOpen(true);
  };

  const openEdit = (t: Tutorial) => {
    setEditing(t);
    setTitle(t.title);
    setDescription(t.description || '');
    setContent(t.content || '');
    setThumbnailUrl(t.thumbnail_url || '');
    setVideoUrl(t.video_url || '');
    setPlatform(t.platform);
    setCategoryId(t.category_id || '');
    setStatus(t.status);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !title.trim()) {
      showToast('Tutorial title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        owner_id: user?.id || null,
        category_id: categoryId || null,
        title: title.trim(),
        slug: editing ? editing.slug : `${slugify(title)}-${Date.now().toString().slice(-4)}`,
        description: description.trim(),
        content: content.trim(),
        thumbnail_url: thumbnailUrl.trim() || null,
        video_url: videoUrl.trim() || null,
        platform,
        status,
        published_at:
          status === 'published'
            ? editing?.published_at || new Date().toISOString()
            : null,
      };

      const { error } = editing
        ? await supabase.from('tutorials').update(payload).eq('id', editing.id)
        : await supabase.from('tutorials').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      showToast(editing ? 'Tutorial updated' : 'Tutorial added', 'success');
      setFormOpen(false);
      await loadTutorials();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('tutorials').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setTutorials((prev) => prev.filter((t) => t.id !== id));
    showToast('Tutorial deleted', 'success');
  };

  const togglePublish = async (t: Tutorial) => {
    if (!supabase) return;
    const nextStatus: PublishStatus = t.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('tutorials')
      .update({
        status: nextStatus,
        published_at: nextStatus === 'published' ? t.published_at || new Date().toISOString() : null,
      })
      .eq('id', t.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadTutorials();
    showToast(nextStatus === 'published' ? 'Tutorial published' : 'Saved as draft', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">Tutorials</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Publish YouTube, Instagram, and step-by-step editing tutorials.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Add Tutorial</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#172033]">
              {editing ? 'Edit Tutorial' : 'New Tutorial'}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="p-1.5 text-[#64748B]">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as TutorialPlatform)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              >
                <option value="youtube">YouTube Tutorial</option>
                <option value="instagram">Instagram Tutorial</option>
                <option value="guide">Step-by-Step Guide</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              >
                <option value="">Uncategorized</option>
                {tutorialCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Video URL (YouTube / Instagram)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
            />
          </div>

          <MediaUploadInput
            label="Thumbnail Image"
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            accept="image/*"
          />

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Tutorial Content / Notes
            </label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PublishStatus)}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-sm font-medium"
            >
              <option value="draft">Save as Draft</option>
              <option value="published">Publish Publicly</option>
            </select>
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
                {saving ? 'Saving...' : 'Save Tutorial'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-6 text-sm text-[#64748B]">Loading tutorials...</div>
      ) : tutorials.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
          No tutorials created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tutorials.map((t) => (
            <div key={t.id} className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden flex flex-col">
              <div className="aspect-video w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                <SafeImage
                  src={t.thumbnail_url}
                  alt={t.title}
                  fallbackLabel={t.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span className="capitalize">{t.platform} · {t.category?.name || 'Tutorial'}</span>
                    <span className={t.status === 'published' ? 'text-[#16A34A] font-semibold' : 'font-semibold'}>
                      {t.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#172033] mt-1">{t.title}</h3>
                  <p className="text-xs text-[#64748B] mt-1 tabular-nums">{formatDate(t.updated_at)}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => togglePublish(t)}
                    className="text-xs font-semibold text-[#6366F1] hover:underline"
                  >
                    {t.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(t)}
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#172033]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#DC2626]"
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
