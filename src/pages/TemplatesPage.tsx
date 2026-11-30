import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { formatDate, sanitizeExternalUrl } from '../lib/utils';
import { TemplateItem, TemplatePlatform } from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EmptyState } from '../components/EmptyState';

interface TemplatesPageProps {
  platform: TemplatePlatform;
}

export function TemplatesPage({ platform }: TemplatesPageProps) {
  const { categories } = useSite();
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [activeCategory, setActiveCategory] = useState('all');

  const isCapCut = platform === 'capcut';
  const pageTitle = isCapCut ? 'CapCut Templates' : 'VN Templates';
  const pagePath = isCapCut ? '/capcut-templates' : '/vn-templates';
  const pageDesc = isCapCut
    ? 'Ready-to-use CapCut templates with direct links and companion tutorials from CHANDAN EDITS.'
    : 'Curated VN video editor templates, transitions, and color grading presets from CHANDAN EDITS.';

  const templateCategories = useMemo(
    () => categories.filter((c) => c.section_type === 'templates'),
    [categories]
  );

  useEffect(() => {
    setActiveCategory('all');
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    supabase
      .from('templates')
      .select('*, category:categories(*)')
      .eq('status', 'published')
      .eq('platform', platform)
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        setTemplates((data || []) as TemplateItem[]);
        setLoading(false);
      });
  }, [platform]);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return templates;
    return templates.filter((t) => t.category_id === activeCategory);
  }, [templates, activeCategory]);

  return (
    <>
      <SeoHead
        title={pageTitle}
        description={pageDesc}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: pageTitle, path: pagePath },
        ]}
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <Link
              to="/capcut-templates"
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                isCapCut
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white'
                  : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#172033]'
              }`}
            >
              CapCut Templates
            </Link>
            <Link
              to="/vn-templates"
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                !isCapCut
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white'
                  : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#172033]'
              }`}
            >
              VN Templates
            </Link>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
            {pageTitle}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-2xl">
            {pageDesc}
          </p>

          {templateCategories.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F1F5F9] rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeCategory === 'all'
                    ? 'bg-white text-[#172033] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                All Templates
              </button>
              {templateCategories.map((cat) => (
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
      </section>

      <section className="bg-[#F8FAFC] py-14 min-h-[50vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState message="No templates uploaded yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((tpl) => {
                const safeTemplateUrl = sanitizeExternalUrl(tpl.template_url);
                const safeTutorialUrl = sanitizeExternalUrl(tpl.tutorial_url);

                return (
                  <article
                    key={tpl.id}
                    className="flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-[16/10] w-full bg-[#F1F5F9] border-b border-[#E2E8F0] overflow-hidden">
                      <SafeImage
                        src={tpl.thumbnail_url}
                        alt={tpl.title}
                        fallbackLabel={tpl.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1.5">
                          <span>{isCapCut ? 'CapCut' : 'VN Editor'}</span>
                          {tpl.category?.name && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{tpl.category.name}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDate(tpl.published_at || tpl.created_at)}
                          </span>
                        </div>
                        <h2 className="font-display text-lg font-semibold text-[#172033]">
                          {tpl.title}
                        </h2>
                        {tpl.description && (
                          <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                            {tpl.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#E2E8F0]">
                        {safeTemplateUrl && (
                          <a
                            href={safeTemplateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                          >
                            <span>{isCapCut ? 'Use CapCut Template' : 'Use VN Template'}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {safeTutorialUrl && (
                          <a
                            href={safeTutorialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#172033] hover:border-[#6366F1]"
                          >
                            <PlayCircle className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
                            <span>Tutorial</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
