import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  type: string;
  path: string;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    const client = supabase;
    if (!client) {
      setResults([]);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const pattern = `%${trimmed}%`;
        const [promptsRes, projectsRes, tipsRes, tutorialsRes, templatesRes] = await Promise.all([
          client
            .from('ai_prompts')
            .select('id, title, short_description, prompt_group')
            .eq('status', 'published')
            .or(`title.ilike.${pattern},short_description.ilike.${pattern},prompt_text.ilike.${pattern}`)
            .limit(5),
          client
            .from('portfolio_projects')
            .select('id, title, description')
            .eq('status', 'published')
            .or(`title.ilike.${pattern},description.ilike.${pattern}`)
            .limit(5),
          client
            .from('editing_tips')
            .select('id, title, slug, description')
            .eq('status', 'published')
            .or(`title.ilike.${pattern},description.ilike.${pattern}`)
            .limit(5),
          client
            .from('tutorials')
            .select('id, title, slug, description')
            .eq('status', 'published')
            .or(`title.ilike.${pattern},description.ilike.${pattern}`)
            .limit(5),
          client
            .from('templates')
            .select('id, title, description, platform')
            .eq('status', 'published')
            .or(`title.ilike.${pattern},description.ilike.${pattern}`)
            .limit(5),
        ]);

        if (cancelled) return;

        const merged: SearchResult[] = [];
        promptsRes.data?.forEach((p) => {
          merged.push({
            id: `prompt-${p.id}`,
            title: p.title,
            subtitle: p.short_description || 'AI Prompt',
            type: 'AI Prompt',
            path: `/ai-prompts/${p.prompt_group || 'photo'}`,
          });
        });
        projectsRes.data?.forEach((p) => {
          merged.push({
            id: `project-${p.id}`,
            title: p.title,
            subtitle: p.description || 'Portfolio Project',
            type: 'Portfolio',
            path: '/portfolio',
          });
        });
        tipsRes.data?.forEach((t) => {
          merged.push({
            id: `tip-${t.id}`,
            title: t.title,
            subtitle: t.description || 'Editing Tip',
            type: 'Editing Tip',
            path: `/editing-tips/${t.slug}`,
          });
        });
        tutorialsRes.data?.forEach((tut) => {
          merged.push({
            id: `tut-${tut.id}`,
            title: tut.title,
            subtitle: tut.description || 'Tutorial',
            type: 'Tutorial',
            path: `/tutorials/${tut.slug}`,
          });
        });
        templatesRes.data?.forEach((tpl) => {
          merged.push({
            id: `tpl-${tpl.id}`,
            title: tpl.title,
            subtitle: tpl.description || 'Template',
            type: tpl.platform === 'capcut' ? 'CapCut Template' : 'VN Template',
            path: tpl.platform === 'capcut' ? '/capcut-templates' : '/vn-templates',
          });
        });

        setResults(merged);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#172033]/30 backdrop-blur-[2px] pt-20 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search CHANDAN EDITS"
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E2E8F0]">
          <Search className="h-5 w-5 text-[#64748B] shrink-0" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AI prompts, editing tips, templates, tutorials..."
            className="w-full bg-transparent text-sm sm:text-base text-[#172033] placeholder:text-[#64748B] focus:outline-none"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-[#6366F1] shrink-0" />}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3">
          {query.trim().length < 2 ? (
            <div className="px-3 py-6 text-center text-sm text-[#64748B]">
              Type at least 2 characters to search published resources.
            </div>
          ) : !loading && results.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-[#64748B]">
              No published results found for &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(item.path);
                    }}
                    className="w-full flex items-center justify-between gap-4 px-3 py-3 text-left rounded-xl hover:bg-[#F8FAFC] transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#6366F1]">{item.type}</p>
                      <p className="font-display text-sm font-semibold text-[#172033] truncate mt-0.5">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#64748B] truncate mt-0.5">{item.subtitle}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#64748B] group-hover:text-[#6366F1] shrink-0 transition-colors" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
