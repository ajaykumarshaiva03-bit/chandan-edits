import { useEffect, useMemo, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import { PortfolioProject } from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EmptyState } from '../components/EmptyState';
import { PortfolioLightbox } from '../components/PortfolioLightbox';

export function PortfolioPage() {
  const { categories } = useSite();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const portfolioCategories = useMemo(
    () => categories.filter((c) => c.section_type === 'portfolio'),
    [categories]
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('portfolio_projects')
      .select('*, category:categories(*)')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        if (data) setProjects(data as PortfolioProject[]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((p) => p.category_id === activeCategory);
  }, [projects, activeCategory]);

  return (
    <>
      <SeoHead
        title="My Portfolio"
        description="Explore photo editing projects, before-and-after transformations, AI artwork, video edits, and creative graphics by CHANDAN EDITS."
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'My Portfolio', path: '/portfolio' },
        ]}
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase mb-2">
            Portfolio Gallery
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
            Creative Editing Projects
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-2xl">
            Photo edits, before-and-after retouching, AI-generated imagery, Reels thumbnails, and visual effects.
          </p>

          {portfolioCategories.length > 0 && (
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
                All Projects
              </button>
              {portfolioCategories.map((cat) => (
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
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState message="No projects uploaded yet." />
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {filtered.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="break-inside-avoid w-full text-left rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md group block"
                >
                  <div className="aspect-[4/3] w-full bg-[#F1F5F9] border-b border-[#E2E8F0] overflow-hidden">
                    <SafeImage
                      src={project.cover_image_url}
                      alt={project.title}
                      fallbackLabel={project.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1.5">
                      {project.category?.name && <span>{project.category.name}</span>}
                      {project.before_image_url && project.after_image_url && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#6366F1] font-medium">Before &amp; After</span>
                        </>
                      )}
                      {(project.published_at || project.created_at) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDate(project.published_at || project.created_at)}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#172033] group-hover:text-[#6366F1] transition-colors">
                      {project.title}
                    </h2>
                    {project.description && (
                      <p className="mt-2 text-sm text-[#64748B] line-clamp-2">
                        {project.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <PortfolioLightbox project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}
