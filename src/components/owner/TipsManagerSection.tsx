import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../Toast';
import { formatDate, slugify } from '../../lib/utils';
import { EditingTip, PublishStatus, TipStep } from '../../types/database';
import { MediaUploadInput } from './MediaUploadInput';

export function TipsManagerSection() {
  const { user } = useAuth();
  const { categories } = useSite();
  const { showToast } = useToast();

  const [tips, setTips] = useState<EditingTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EditingTip | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [steps, setSteps] = useState<TipStep[]>([]);
  const [screenshotsText, setScreenshotsText] = useState('');
  const [extraShotUrl, setExtraShotUrl] = useState('');
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [saving, setSaving] = useState(false);

  const tipCategories = categories.filter((c) => c.section_type === 'editing_tips');

  const loadTips = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('editing_tips')
      .select('*, category:categories(*)')
      .order('updated_at', { ascending: false });
    setTips(
      (data || []).map((item) => ({
        ...item,
        steps: Array.isArray(item.steps) ? item.steps : [],
        screenshots: Array.isArray(item.screenshots) ? item.screenshots : [],
      })) as EditingTip[]
    );
    setLoading(false);
  };

  useEffect(() => {
    loadTips();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setContent('');
    setThumbnailUrl('');
    setVideoUrl('');
    setCategoryId(tipCategories[0]?.id || '');
    setSteps([]);
    setScreenshotsText('');
    setExtraShotUrl('');
    setStatus('draft');
    setFormOpen(true);
  };

  const openEdit = (tip: EditingTip) => {
    setEditing(tip);
    setTitle(tip.title);
    setDescription(tip.description || '');
    setContent(tip.content || '');
    setThumbnailUrl(tip.thumbnail_url || '');
    setVideoUrl(tip.video_url || '');
    setCategoryId(tip.category_id || '');
    setSteps(tip.steps || []);
    setScreenshotsText((tip.screenshots || []).join('\n'));
    setExtraShotUrl('');
    setStatus(tip.status);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !title.trim()) {
      showToast('Article title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const screenshots = screenshotsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const cleanedSteps = steps.filter((s) => s.title.trim() || s.description.trim());

      const payload = {
        owner_id: user?.id || null,
        category_id: categoryId || null,
        title: title.trim(),
        slug: editing ? editing.slug : `${slugify(title)}-${Date.now().toString().slice(-4)}`,
        description: description.trim(),
        content: content.trim(),
        steps: cleanedSteps,
        thumbnail_url: thumbnailUrl.trim() || null,
        screenshots,
        video_url: videoUrl.trim() || null,
        status,
        published_at:
          status === 'published'
            ? editing?.published_at || new Date().toISOString()
            : null,
      };

      const { error } = editing
        ? await supabase.from('editing_tips').update(payload).eq('id', editing.id)
        : await supabase.from('editing_tips').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      showToast(editing ? 'Editing tip updated' : 'Editing tip saved', 'success');
      setFormOpen(false);
      await loadTips();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('editing_tips').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setTips((prev) => prev.filter((t) => t.id !== id));
    showToast('Editing tip deleted', 'success');
  };

  const togglePublish = async (tip: EditingTip) => {
    if (!supabase) return;
    const nextStatus: PublishStatus = tip.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('editing_tips')
      .update({
        status: nextStatus,
        published_at: nextStatus === 'published' ? tip.published_at || new Date().toISOString() : null,
      })
      .eq('id', tip.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadTips();
    showToast(nextStatus === 'published' ? 'Article published' : 'Saved as draft', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">Editing Tips</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Write step-by-step editing guides with screenshots and video references.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Add Editing Tip</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#172033]">
              {editing ? 'Edit Tip Article' : 'New Editing Tip'}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="p-1.5 text-[#64748B]">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Heading / Title *</label>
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
                {tipCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Short Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Full Article Content</label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#172033]">Step-by-Step Instructions</label>
              <button
                type="button"
                onClick={() => setSteps((prev) => [...prev, { title: '', description: '' }])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#6366F1]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Step</span>
              </button>
            </div>
            {steps.map((step, idx) => (
              <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s))
                      )
                    }
                    placeholder={`Step ${idx + 1} title`}
                    className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-[#DC2626]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={step.description}
                  onChange={(e) =>
                    setSteps((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, description: e.target.value } : s))
                    )
                  }
                  placeholder="Step explanation..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <MediaUploadInput
              label="Upload Screenshot (appends to list)"
              value={extraShotUrl}
              onChange={(url) => {
                if (url) {
                  setScreenshotsText((prev) => (prev ? `${prev}\n${url}` : url));
                  setExtraShotUrl('');
                }
              }}
              accept="image/*"
            />
            <label className="block text-xs font-semibold text-[#172033]">
              Screenshot URLs (one per line)
            </label>
            <textarea
              rows={2}
              value={screenshotsText}
              onChange={(e) => setScreenshotsText(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Video Link (Optional)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/..."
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
                {saving ? 'Saving...' : 'Save Article'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-6 text-sm text-[#64748B]">Loading editing tips...</div>
      ) : tips.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
          No editing tips created yet.
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          {tips.map((tip) => (
            <div key={tip.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span>{tip.category?.name || 'Uncategorized'}</span>
                  <span aria-hidden="true">·</span>
                  <span className={tip.status === 'published' ? 'text-[#16A34A] font-semibold' : 'font-semibold'}>
                    {tip.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatDate(tip.updated_at)}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#172033] mt-1">{tip.title}</h3>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => togglePublish(tip)}
                  className="text-xs font-semibold text-[#6366F1] hover:underline"
                >
                  {tip.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(tip)}
                  className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#172033]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(tip.id)}
                  className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#DC2626]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
