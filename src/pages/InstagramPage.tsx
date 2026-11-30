import { useEffect, useMemo, useState } from 'react';
import { Instagram, ExternalLink } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { formatDate, sanitizeExternalUrl } from '../lib/utils';
import { InstagramPost } from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EmptyState } from '../components/EmptyState';

export function InstagramPage() {
  const { categories } = useSite();
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [activeCategory, setActiveCategory] = useState('all');

  const igCategories = useMemo(
    () => categories.filter((c) => c.section_type === 'instagram'),
    [categories]
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('instagram_posts')
      .select('*, category:categories(*)')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        if (data) setPosts(data as InstagramPost[]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return posts;
    return posts.filter((p) => p.category_id === activeCategory);
  }, [posts, activeCategory]);

  return (
    <>
      <SeoHead
        title="Instagram Content"
        description="Browse Instagram Reels, editing tutorials, AI prompt posts, and before-and-after showcases from CHANDAN EDITS."
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Instagram Content', path: '/instagram' },
        ]}
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase mb-2">
            Instagram Showcase
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
            Instagram Content &amp; Reels
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-2xl">
            Watch published Reels, visual breakdowns, and creative editing posts directly on Instagram.
          </p>

          {igCategories.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F1F5F9] rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeCategory === 'all'
                    ? 'bg-white text-[#172033] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                All Content
              </button>
              {igCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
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
            <EmptyState message="No Instagram posts added yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((post) => {
                const safeIgUrl = sanitizeExternalUrl(post.instagram_url);
                return (
                  <article
                    key={post.id}
                    className="flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-[4/5] w-full bg-[#F1F5F9] border-b border-[#E2E8F0] overflow-hidden">
                      <SafeImage
                        src={post.thumbnail_url}
                        alt={post.title}
                        fallbackLabel={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1.5">
                          {post.category?.name && <span>{post.category.name}</span>}
                          {post.category?.name && <span aria-hidden="true">·</span>}
                          <span className="tabular-nums">
                            {formatDate(post.published_at || post.created_at)}
                          </span>
                        </div>
                        <h2 className="font-display text-lg font-semibold text-[#172033]">
                          {post.title}
                        </h2>
                        {post.description && (
                          <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                            {post.description}
                          </p>
                        )}
                      </div>

                      {safeIgUrl && (
                        <a
                          href={safeIgUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                        >
                          <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View on Instagram</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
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
