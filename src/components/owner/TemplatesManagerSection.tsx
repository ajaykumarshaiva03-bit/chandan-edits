import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../Toast';
import { formatDate, sanitizeExternalUrl } from '../../lib/utils';
import { PublishStatus, TemplateItem, TemplatePlatform } from '../../types/database';
import { MediaUploadInput } from './MediaUploadInput';
import { SafeImage } from '../SafeImage';

interface TemplatesManagerSectionProps {
  platform: TemplatePlatform;
}

export function TemplatesManagerSection({ platform }: TemplatesManagerSectionProps) {
  const { user } = useAuth();
  const { categories } = useSite();
  const { showToast } = useToast();

  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TemplateItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [templateUrl, setTemplateUrl] = useState('');
  const [tutorialUrl, setTutorialUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [saving, setSaving] = useState(false);

  const isCapCut = platform === 'capcut';
  const heading = isCapCut ? 'CapCut Templates' : 'VN Templates';
  const templateCategories = categories.filter((c) => c.section_type === 'templates');

  const loadTemplates = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('templates')
      .select('*, category:categories(*)')
      .eq('platform', platform)
      .order('updated_at', { ascending: false });
    setTemplates((data || []) as TemplateItem[]);
    setLoading(false);
  };

  useEffect(() => {
    setFormOpen(false);
    loadTemplates();
  }, [platform]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setThumbnailUrl('');
    setTemplateUrl('');
    setTutorialUrl('');
    setCategoryId(templateCategories[0]?.id || '');
    setStatus('draft');
    setFormOpen(true);
  };

  const openEdit = (tpl: TemplateItem) => {
    setEditing(tpl);
    setTitle(tpl.title);
    setDescription(tpl.description || '');
    setThumbnailUrl(tpl.thumbnail_url || '');
    setTemplateUrl(tpl.template_url);
    setTutorialUrl(tpl.tutorial_url || '');
    setCategoryId(tpl.category_id || '');
    setStatus(tpl.status);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !title.trim() || !templateUrl.trim()) {
      showToast('Template title and template URL are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        owner_id: user?.id || null,
        category_id: categoryId || null,
        platform,
        title: title.trim(),
        description: description.trim(),
        thumbnail_url: thumbnailUrl.trim() || null,
        template_url: templateUrl.trim(),
        tutorial_url: tutorialUrl.trim() || null,
        status,
        published_at:
          status === 'published'
            ? editing?.published_at || new Date().toISOString()
            : null,
      };

      const { error } = editing
        ? await supabase.from('templates').update(payload).eq('id', editing.id)
        : await supabase.from('templates').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      showToast(editing ? 'Template updated' : 'Template added', 'success');
      setFormOpen(false);
      await loadTemplates();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('templates').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    showToast('Template deleted', 'success');
  };

  const togglePublish = async (tpl: TemplateItem) => {
    if (!supabase) return;
    const nextStatus: PublishStatus = tpl.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('templates')
      .update({
        status: nextStatus,
        published_at: nextStatus === 'published' ? tpl.published_at || new Date().toISOString() : null,
      })
      .eq('id', tpl.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadTemplates();
    showToast(nextStatus === 'published' ? 'Template published' : 'Saved as draft', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">{heading}</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Add, edit, publish, and manage {isCapCut ? 'CapCut' : 'VN'} templates.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Add {isCapCut ? 'CapCut' : 'VN'} Template</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#172033]">
              {editing ? `Edit ${heading}` : `New ${isCapCut ? 'CapCut' : 'VN'} Template`}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="p-1.5 text-[#64748B]">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">Template Title *</label>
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
                {templateCategories.map((c) => (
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
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                {isCapCut ? 'CapCut Template Link *' : 'VN Template Link *'}
              </label>
              <input
                type="url"
                required
                value={templateUrl}
                onChange={(e) => setTemplateUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                Tutorial Link (Optional)
              </label>
              <input
                type="url"
                value={tutorialUrl}
                onChange={(e) => setTutorialUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <MediaUploadInput
            label="Template Thumbnail"
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            accept="image/*"
          />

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
                {saving ? 'Saving...' : 'Save Template'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-6 text-sm text-[#64748B]">Loading templates...</div>
      ) : templates.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
          No {isCapCut ? 'CapCut' : 'VN'} templates uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((tpl) => {
            const safeUrl = sanitizeExternalUrl(tpl.template_url);
            return (
              <div key={tpl.id} className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden flex flex-col">
                <div className="aspect-[16/10] w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                  <SafeImage
                    src={tpl.thumbnail_url}
                    alt={tpl.title}
                    fallbackLabel={tpl.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#64748B]">
                      <span>{tpl.category?.name || (isCapCut ? 'CapCut' : 'VN')}</span>
                      <span className={tpl.status === 'published' ? 'text-[#16A34A] font-semibold' : 'font-semibold'}>
                        {tpl.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#172033] mt-1">{tpl.title}</h3>
                    <p className="text-xs text-[#64748B] mt-1 tabular-nums">{formatDate(tpl.updated_at)}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => togglePublish(tpl)}
                        className="text-xs font-semibold text-[#6366F1] hover:underline"
                      >
                        {tpl.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#64748B] hover:text-[#172033] inline-flex items-center gap-1"
                        >
                          <span>Link</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(tpl)}
                        className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#172033]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tpl.id)}
                        className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
