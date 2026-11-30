import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, PlayCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { extractYouTubeEmbedUrl, formatDate, sanitizeExternalUrl } from '../lib/utils';
import { Tutorial } from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EmptyState } from '../components/EmptyState';

export function TutorialsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { categories, ownerProfile } = useSite();
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [activeCategory, setActiveCategory] = useState('all');

  const tutorialCategories = useMemo(
    () => categories.filter((c) => c.section_type === 'tutorials'),
    [categories]
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('tutorials')
      .select('*, category:categories(*)')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        if (data) setTutorials(data as Tutorial[]);
        setLoading(false);
      });
  }, []);

  const selectedTutorial = useMemo(
    () => (slug ? tutorials.find((t) => t.slug === slug) || null : null),
    [slug, tutorials]
  );

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return tutorials;
    return tutorials.filter((t) => t.category_id === activeCategory);
  }, [tutorials, activeCategory]);

  if (slug) {
    if (loading) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
          <div className="h-10 w-2/3 bg-[#F1F5F9] rounded-xl animate-pulse" />
          <div className="h-80 bg-[#F1F5F9] rounded-2xl animate-pulse" />
        </div>
      );
    }

    if (!selectedTutorial) {
      return (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <EmptyState
            message="Tutorial not found."
            action={
              <Link
                to="/tutorials"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Tutorials</span>
              </Link>
            }
          />
        </section>
      );
    }

    const embedUrl = extractYouTubeEmbedUrl(selectedTutorial.video_url);
    const safeVideoUrl = sanitizeExternalUrl(selectedTutorial.video_url);
    const pubDate = formatDate(selectedTutorial.published_at || selectedTutorial.created_at);

    return (
      <>
        <SeoHead
          title={selectedTutorial.title}
          description={selectedTutorial.description || selectedTutorial.title}
          breadcrumbs={[
            { name: 'Home', path: '/' },
            { name: 'Tutorials', path: '/tutorials' },
            { name: selectedTutorial.title, path: `/tutorials/${selectedTutorial.slug}` },
          ]}
          articleSchema={{
            headline: selectedTutorial.title,
            description: selectedTutorial.description || selectedTutorial.title,
            datePublished: selectedTutorial.published_at || selectedTutorial.created_at,
            dateModified: selectedTutorial.updated_at,
            image: selectedTutorial.thumbnail_url,
            authorName: ownerProfile?.full_name || 'Chandan',
          }}
        />

        <article className="bg-white py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              to="/tutorials"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#6366F1] mb-6"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Tutorials</span>
            </Link>

            <div className="flex items-center gap-2 text-xs text-[#64748B] mb-3">
              <span className="capitalize">{selectedTutorial.platform}</span>
              {selectedTutorial.category?.name && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{selectedTutorial.category.name}</span>
                </>
              )}
              {pubDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{pubDate}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
              {selectedTutorial.title}
            </h1>

            {selectedTutorial.description && (
              <p className="mt-4 text-lg text-[#64748B] leading-relaxed">
                {selectedTutorial.description}
              </p>
            )}

            {embedUrl ? (
              <div className="mt-8 aspect-video w-full rounded-2xl overflow-hidden border border-[#E2E8F0]">
                <iframe
                  src={embedUrl}
                  title={selectedTutorial.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : selectedTutorial.thumbnail_url ? (
              <div className="mt-8 aspect-video w-full rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
                <SafeImage
                  src={selectedTutorial.thumbnail_url}
                  alt={selectedTutorial.title}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}

            {safeVideoUrl && !embedUrl && (
              <div className="mt-6">
                <a
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Watch Tutorial Video</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}

            {selectedTutorial.content && (
              <div className="mt-8 text-base text-[#172033] leading-[1.75] whitespace-pre-line max-w-[70ch]">
                {selectedTutorial.content}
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
        title="Tutorials"
        description="Step-by-step YouTube, Instagram, photo editing, video editing, and AI tool tutorials by CHANDAN EDITS."
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Tutorials', path: '/tutorials' },
        ]}
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase mb-2">
            Tutorial Library
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
            Photo, Video &amp; AI Tutorials
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-2xl">
            Watch YouTube and Instagram video walkthroughs alongside step-by-step written tutorials.
          </p>

          {tutorialCategories.length > 0 && (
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
                All Tutorials
              </button>
              {tutorialCategories.map((cat) => (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState message="No tutorials published yet." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((tutorial) => (
                <Link
                  key={tutorial.id}
                  to={`/tutorials/${tutorial.slug}`}
                  className="group flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-video w-full bg-[#F1F5F9] border-b border-[#E2E8F0] overflow-hidden">
                    <SafeImage
                      src={tutorial.thumbnail_url}
                      alt={tutorial.title}
                      fallbackLabel={tutorial.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1.5">
                        <span className="capitalize">{tutorial.platform}</span>
                        {tutorial.category?.name && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{tutorial.category.name}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatDate(tutorial.published_at || tutorial.created_at)}
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-semibold text-[#172033] group-hover:text-[#6366F1] transition-colors">
                        {tutorial.title}
                      </h2>
                      {tutorial.description && (
                        <p className="mt-2 text-sm text-[#64748B] line-clamp-2">
                          {tutorial.description}
                        </p>
                      )}
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6366F1]">
                      <span>Open Tutorial</span>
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
