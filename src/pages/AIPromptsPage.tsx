import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { AIPrompt, PromptGroup } from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { PromptCard } from '../components/PromptCard';
import { EmptyState } from '../components/EmptyState';

interface AIPromptsPageProps {
  group: PromptGroup;
}

const GROUP_META: Record<
  PromptGroup,
  { title: string; subtitle: string; path: string }
> = {
  photo: {
    title: 'AI Photo Editing Prompts',
    subtitle: 'Curated prompts for portrait retouching, lighting transformations, and creative photo edits.',
    path: '/ai-prompts/photo',
  },
  video: {
    title: 'AI Video Prompts',
    subtitle: 'Structured AI video generation and motion transformation prompts for Reels and visual stories.',
    path: '/ai-prompts/video',
  },
  image: {
    title: 'AI Image Generation Prompts',
    subtitle: 'Detailed scene, lighting, and style prompts for generating original AI artwork.',
    path: '/ai-prompts/image',
  },
};

export function AIPromptsPage({ group }: AIPromptsPageProps) {
  const { categories } = useSite();
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const meta = GROUP_META[group];
  const promptCategories = useMemo(
    () => categories.filter((c) => c.section_type === 'ai_prompts'),
    [categories]
  );

  useEffect(() => {
    setActiveCategory('all');
    setSearchTerm('');

    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    supabase
      .from('ai_prompts')
      .select('*, category:categories(*)')
      .eq('status', 'published')
      .eq('prompt_group', group)
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        setPrompts((data || []) as AIPrompt[]);
        setLoading(false);
      });
  }, [group]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return prompts.filter((p) => {
      const matchesCat = activeCategory === 'all' || p.category_id === activeCategory;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.prompt_text.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [prompts, activeCategory, searchTerm]);

  return (
    <>
      <SeoHead
        title={meta.title}
        description={meta.subtitle}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: meta.title, path: meta.path },
        ]}
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {(Object.keys(GROUP_META) as PromptGroup[]).map((key) => (
              <Link
                key={key}
                to={GROUP_META[key].path}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  group === key
                    ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white'
                    : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {GROUP_META[key].title}
              </Link>
            ))}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
            {meta.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-2xl">
            {meta.subtitle}
          </p>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search
                className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search prompts by title or keywords..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder:text-[#64748B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
              />
            </div>

            {promptCategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F1F5F9] rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activeCategory === 'all'
                      ? 'bg-white text-[#172033] shadow-sm'
                      : 'text-[#64748B] hover:text-[#172033]'
                  }`}
                >
                  All
                </button>
                {promptCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      activeCategory === cat.id
                        ? 'bg-white text-[#172033] shadow-sm'
                        : 'text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-14 min-h-[50vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState message="No prompts published yet." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
