import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { extractYouTubeEmbedUrl, formatDate, sanitizeExternalUrl } from '../lib/utils';
import { EditingTip } from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EmptyState } from '../components/EmptyState';

export function EditingTipsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { categories, ownerProfile } = useSite();
  const [tips, setTips] = useState<EditingTip[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const tipCategories = useMemo(
    () => categories.filter((c) => c.section_type === 'editing_tips'),
    [categories]
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('editing_tips')
      .select('*, category:categories(*)')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        if (data) {
          setTips(
            data.map((item) => ({
              ...item,
              steps: Array.isArray(item.steps) ? item.steps : [],
              screenshots: Array.isArray(item.screenshots) ? item.screenshots : [],
            })) as EditingTip[]
          );
        }
        setLoading(false);
      });
  }, []);

  const selectedArticle = useMemo(
    () => (slug ? tips.find((t) => t.slug === slug) || null : null),
    [slug, tips]
  );

  const relatedArticles = useMemo(() => {
    if (!selectedArticle) return [];
    return tips
      .filter(
        (t) =>
          t.id !== selectedArticle.id &&
          (t.category_id === selectedArticle.category_id || !selectedArticle.category_id)
      )
      .slice(0, 3);
  }, [selectedArticle, tips]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tips.filter((tip) => {
      const matchesCat = activeCategory === 'all' || tip.category_id === activeCategory;
      const matchesQuery =
        !q ||
        tip.title.toLowerCase().includes(q) ||
        tip.description.toLowerCase().includes(q) ||
        tip.content.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [tips, activeCategory, searchTerm]);

  if (slug) {
    if (loading) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
          <div className="h-10 w-2/3 bg-[#F1F5F9] rounded-xl animate-pulse" />
          <div className="h-72 bg-[#F1F5F9] rounded-2xl animate-pulse" />
        </div>
      );
    }

    if (!selectedArticle) {
      return (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <EmptyState
            message="Editing tip not found."
            subtitle="This article may have been unpublished or removed."
            action={
              <Link
                to="/editing-tips"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Editing Tips</span>
              </Link>
            }
          />
        </section>
      );
    }

    const embedUrl = extractYouTubeEmbedUrl(selectedArticle.video_url);
    const safeVideoUrl = sanitizeExternalUrl(selectedArticle.video_url);
    const pubDate = formatDate(selectedArticle.published_at || selectedArticle.created_at);

    return (
      <>
        <SeoHead
          title={selectedArticle.title}
          description={selectedArticle.description || selectedArticle.title}
          breadcrumbs={[
            { name: 'Home', path: '/' },
            { name: 'Editing Tips & Tricks', path: '/editing-tips' },
            { name: selectedArticle.title, path: `/editing-tips/${selectedArticle.slug}` },
          ]}
          articleSchema={{
            headline: selectedArticle.title,
            description: selectedArticle.description || selectedArticle.title,
            datePublished: selectedArticle.published_at || selectedArticle.created_at,
            dateModified: selectedArticle.updated_at,
            image: selectedArticle.thumbnail_url,
            authorName: ownerProfile?.full_name || 'Chandan',
          }}
        />

        <article className="bg-white py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              to="/editing-tips"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#6366F1] mb-6"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Editing Tips</span>
            </Link>

            <div className="flex items-center gap-2 text-xs text-[#64748B] mb-3">
              {selectedArticle.category?.name && <span>{selectedArticle.category.name}</span>}
              {selectedArticle.category?.name && pubDate && <span aria-hidden="true">·</span>}
              {pubDate && <span className="tabular-nums">{pubDate}</span>}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033] headline-balance">
              {selectedArticle.title}
            </h1>

            {selectedArticle.description && (
              <p className="mt-4 text-lg text-[#64748B] leading-relaxed">
                {selectedArticle.description}
              </p>
            )}

            {selectedArticle.thumbnail_url && (
              <div className="mt-8 aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
                <SafeImage
                  src={selectedArticle.thumbnail_url}
                  alt={selectedArticle.title}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {selectedArticle.content && (
              <div className="mt-8 text-base text-[#172033] leading-[1.75] whitespace-pre-line max-w-[70ch]">
                {selectedArticle.content}
              </div>
            )}

            {selectedArticle.steps.length > 0 && (
              <div className="mt-10 space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#172033]">
                  Step-by-Step Instructions
                </h2>
                <ol className="space-y-4">
                  {selectedArticle.steps.map((step, index) => (
                    <li
                      key={`${step.title}-${index}`}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 space-y-3"
                    >
                      <p className="font-display text-base font-bold text-[#172033]">
                        {String(index + 1).padStart(2, '0')}. {step.title}
                      </p>
                      <p className="text-sm sm:text-base text-[#64748B] leading-relaxed whitespace-pre-line">
                        {step.description}
                      </p>
                      {step.image_url && (
                        <div className="rounded-xl overflow-hidden border border-[#E2E8F0] bg-white">
                          <SafeImage
                            src={step.image_url}
                            alt={step.title}
                            className="w-full max-h-96 object-contain"
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {selectedArticle.screenshots.length > 0 && (
              <div className="mt-10 space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#172033]">Screenshots</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedArticle.screenshots.map((shot, idx) => (
                    <div
                      key={`${shot}-${idx}`}
                      className="rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]"
                    >
                      <SafeImage
                        src={shot}
                        alt={`${selectedArticle.title} screenshot ${idx + 1}`}
                        className="w-full h-64 object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(embedUrl || safeVideoUrl) && (
              <div className="mt-10 space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#172033]">Video Reference</h2>
                {embedUrl ? (
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-[#E2E8F0]">
                    <iframe
                      src={embedUrl}
                      title={selectedArticle.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : safeVideoUrl ? (
                  <a
                    href={safeVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    <span>Watch Video Guide</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            )}

            {relatedArticles.length > 0 && (
              <div className="mt-14 pt-10 border-t border-[#E2E8F0]">
                <h2 className="font-display text-xl font-bold text-[#172033] mb-6">
                  Related Editing Tips
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/editing-tips/${rel.slug}`}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:border-[#6366F1]/50 transition-colors"
                    >
                      <p className="text-xs text-[#64748B] mb-1">
                        {rel.category?.name || 'Editing Tip'}
                      </p>
                      <p className="font-display text-sm font-semibold text-[#172033]">
                        {rel.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Editing Tips & Tricks"
        description="Read practical Instagram Reels, CapCut, VN, photo, video, and AI editing tips and step-by-step guides."
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Editing Tips & Tricks', path: '/editing-tips' },
        ]}
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase mb-2">
            Educational Guides
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
            Editing Tips &amp; Tricks
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-2xl">
            Detailed techniques for Instagram Reels, CapCut, VN Editor, color grading, and mobile workflows.
          </p>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search editing tips..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder:text-[#64748B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
              />
            </div>

            {tipCategories.length > 0 && (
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
                  All Tips
                </button>
                {tipCategories.map((cat) => (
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
                <div key={n} className="h-72 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState message="No editing tips published yet." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((tip) => (
                <Link
                  key={tip.id}
                  to={`/editing-tips/${tip.slug}`}
                  className="group flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-all duration-200"
                >
                  {tip.thumbnail_url && (
                    <div className="aspect-[16/10] w-full bg-[#F1F5F9] border-b border-[#E2E8F0] overflow-hidden">
                      <SafeImage
                        src={tip.thumbnail_url}
                        alt={tip.title}
                        fallbackLabel={tip.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#64748B] mb-2">
                        {tip.category?.name && <span>{tip.category.name}</span>}
                        {tip.category?.name && <span aria-hidden="true">·</span>}
                        <span className="tabular-nums">
                          {formatDate(tip.published_at || tip.created_at)}
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-semibold text-[#172033] group-hover:text-[#6366F1] transition-colors">
                        {tip.title}
                      </h2>
                      {tip.description && (
                        <p className="mt-2 text-sm text-[#64748B] line-clamp-3 leading-relaxed">
                          {tip.description}
                        </p>
                      )}
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6366F1]">
                      <span>Read Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
