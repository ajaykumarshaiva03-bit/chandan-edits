import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../Toast';
import { formatDate, slugify } from '../../lib/utils';
import { AIPrompt, PromptGroup, PublishStatus } from '../../types/database';
import { MediaUploadInput } from './MediaUploadInput';
import { SafeImage } from '../SafeImage';

export function PromptsManagerSection() {
  const { user } = useAuth();
  const { categories } = useSite();
  const { showToast } = useToast();

  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AIPrompt | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [promptText, setPromptText] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [promptGroup, setPromptGroup] = useState<PromptGroup>('photo');
  const [categoryId, setCategoryId] = useState('');
  const [tutorialUrl, setTutorialUrl] = useState('');
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [saving, setSaving] = useState(false);

  const promptCategories = categories.filter((c) => c.section_type === 'ai_prompts');

  const loadPrompts = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('ai_prompts')
      .select('*, category:categories(*)')
      .order('updated_at', { ascending: false });
    setPrompts((data || []) as AIPrompt[]);
    setLoading(false);
  };

  useEffect(() => {
    loadPrompts();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setShortDescription('');
    setPromptText('');
    setPreviewImageUrl('');
    setPromptGroup('photo');
    setCategoryId(promptCategories[0]?.id || '');
    setTutorialUrl('');
    setStatus('draft');
    setFormOpen(true);
  };

  const openEdit = (p: AIPrompt) => {
    setEditing(p);
    setTitle(p.title);
    setShortDescription(p.short_description || '');
    setPromptText(p.prompt_text);
    setPreviewImageUrl(p.preview_image_url || '');
    setPromptGroup(p.prompt_group);
    setCategoryId(p.category_id || '');
    setTutorialUrl(p.tutorial_url || '');
    setStatus(p.status);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !title.trim() || !promptText.trim()) {
      showToast('Prompt title and full prompt text are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        owner_id: user?.id || null,
        category_id: categoryId || null,
        title: title.trim(),
        slug: editing ? editing.slug : `${slugify(title)}-${Date.now().toString().slice(-4)}`,
        short_description: shortDescription.trim(),
        prompt_text: promptText.trim(),
        preview_image_url: previewImageUrl.trim() || null,
        prompt_group: promptGroup,
        tutorial_url: tutorialUrl.trim() || null,
        status,
        published_at:
          status === 'published'
            ? editing?.published_at || new Date().toISOString()
            : null,
      };

      const { error } = editing
        ? await supabase.from('ai_prompts').update(payload).eq('id', editing.id)
        : await supabase.from('ai_prompts').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      showToast(editing ? 'AI prompt updated' : 'AI prompt created', 'success');
      setFormOpen(false);
      await loadPrompts();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('ai_prompts').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setPrompts((prev) => prev.filter((p) => p.id !== id));
    showToast('AI prompt deleted', 'success');
  };

  const togglePublish = async (p: AIPrompt) => {
    if (!supabase) return;
    const nextStatus: PublishStatus = p.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('ai_prompts')
      .update({
        status: nextStatus,
        published_at: nextStatus === 'published' ? p.published_at || new Date().toISOString() : null,
      })
      .eq('id', p.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadPrompts();
    showToast(nextStatus === 'published' ? 'Prompt published' : 'Prompt unpublished', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">AI Prompts</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Publish AI Photo Editing, AI Video, and AI Image Generation prompts.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Add AI Prompt</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#172033]">
              {editing ? 'Edit AI Prompt' : 'New AI Prompt'}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="p-1.5 text-[#64748B]">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Prompt Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Prompt Section *</label>
              <select
                value={promptGroup}
                onChange={(e) => setPromptGroup(e.target.value as PromptGroup)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              >
                <option value="photo">AI Photo Editing Prompts</option>
                <option value="video">AI Video Prompts</option>
                <option value="image">AI Image Generation Prompts</option>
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
                {promptCategories.map((c) => (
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
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">Complete Prompt Text *</label>
            <textarea
              rows={5}
              required
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-mono"
            />
          </div>

          <MediaUploadInput
            label="Preview Image"
            value={previewImageUrl}
            onChange={setPreviewImageUrl}
            accept="image/*"
          />

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1.5">
              Related Tutorial Link (Optional)
            </label>
            <input
              type="url"
              value={tutorialUrl}
              onChange={(e) => setTutorialUrl(e.target.value)}
              placeholder="https://..."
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
                {saving ? 'Saving...' : 'Save Prompt'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-6 text-sm text-[#64748B]">Loading prompts...</div>
      ) : prompts.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
          No AI prompts created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prompts.map((p) => (
            <div key={p.id} className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden flex flex-col">
              {p.preview_image_url && (
                <div className="aspect-video w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                  <SafeImage src={p.preview_image_url} alt={p.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span className="capitalize">{p.prompt_group} · {p.category?.name || 'General'}</span>
                    <span className={p.status === 'published' ? 'text-[#16A34A] font-semibold' : 'font-semibold'}>
                      {p.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#172033] mt-1">{p.title}</h3>
                  <p className="text-xs font-mono text-[#64748B] mt-2 line-clamp-2">{p.prompt_text}</p>
                  <p className="text-xs text-[#64748B] mt-2 tabular-nums">{formatDate(p.updated_at)}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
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
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#172033]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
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
