import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Film,
  Sparkles,
  Scissors,
  Layers,
  PlayCircle,
  Instagram,
  Youtube,
  Mail,
  MapPin,
  ExternalLink,
  User,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { formatDate, sanitizeAssetUrl, sanitizeExternalUrl } from '../lib/utils';
import {
  AIPrompt,
  EditingTip,
  InstagramPost,
  PortfolioProject,
  TemplateItem,
  Tutorial,
} from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EmptyState } from '../components/EmptyState';
import { PromptCard } from '../components/PromptCard';
import { PortfolioLightbox } from '../components/PortfolioLightbox';

interface LatestEntry {
  id: string;
  title: string;
  subtitle: string;
  kind: string;
  date: string;
  path: string;
  image?: string | null;
}

export function HomePage() {
  const { settings, ownerProfile } = useSite();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [instagramPosts, setInstagramPosts] = useState<InstagramPost[]>([]);
  const [latestItems, setLatestItems] = useState<LatestEntry[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        const [projRes, promptRes, igRes, tipsRes, tutRes, tplRes] = await Promise.all([
          supabase
            .from('portfolio_projects')
            .select('*, category:categories(*)')
            .eq('status', 'published')
            .order('is_featured', { ascending: false })
            .order('published_at', { ascending: false })
            .limit(6),
          supabase
            .from('ai_prompts')
            .select('*, category:categories(*)')
            .eq('status', 'published')
            .order('published_at', { ascending: false })
            .limit(3),
          supabase
            .from('instagram_posts')
            .select('*, category:categories(*)')
            .eq('status', 'published')
            .order('published_at', { ascending: false })
            .limit(6),
          supabase
            .from('editing_tips')
            .select('id, title, slug, description, thumbnail_url, published_at, created_at')
            .eq('status', 'published')
            .order('published_at', { ascending: false })
            .limit(3),
          supabase
            .from('tutorials')
            .select('id, title, slug, description, thumbnail_url, published_at, created_at')
            .eq('status', 'published')
            .order('published_at', { ascending: false })
            .limit(3),
          supabase
            .from('templates')
            .select('id, title, description, thumbnail_url, platform, published_at, created_at')
            .eq('status', 'published')
            .order('published_at', { ascending: false })
            .limit(3),
        ]);

        if (!mounted) return;

        const projData = (projRes.data || []) as PortfolioProject[];
        const promptData = (promptRes.data || []) as AIPrompt[];
        const igData = (igRes.data || []) as InstagramPost[];
        const tipsData = (tipsRes.data || []) as EditingTip[];
        const tutData = (tutRes.data || []) as Tutorial[];
        const tplData = (tplRes.data || []) as TemplateItem[];

        setProjects(projData);
        setPrompts(promptData);
        setInstagramPosts(igData);

        const combined: LatestEntry[] = [
          ...promptData.map((p) => ({
            id: `prompt-${p.id}`,
            title: p.title,
            subtitle: p.short_description || 'AI Prompt',
            kind: 'AI Prompt',
            date: p.published_at || p.created_at,
            path: `/ai-prompts/${p.prompt_group}`,
            image: p.preview_image_url,
          })),
          ...tipsData.map((t) => ({
            id: `tip-${t.id}`,
            title: t.title,
            subtitle: t.description || 'Editing Tip',
            kind: 'Editing Tip',
            date: t.published_at || t.created_at,
            path: `/editing-tips/${t.slug}`,
            image: t.thumbnail_url,
          })),
          ...tutData.map((t) => ({
            id: `tut-${t.id}`,
            title: t.title,
            subtitle: t.description || 'Tutorial',
            kind: 'Tutorial',
            date: t.published_at || t.created_at,
            path: `/tutorials/${t.slug}`,
            image: t.thumbnail_url,
          })),
          ...tplData.map((t) => ({
            id: `tpl-${t.id}`,
            title: t.title,
            subtitle: t.description || 'Template',
            kind: t.platform === 'capcut' ? 'CapCut Template' : 'VN Template',
            date: t.published_at || t.created_at,
            path: t.platform === 'capcut' ? '/capcut-templates' : '/vn-templates',
            image: t.thumbnail_url,
          })),
          ...igData.map((ig) => ({
            id: `ig-${ig.id}`,
            title: ig.title,
            subtitle: ig.description || 'Instagram Showcase',
            kind: 'Instagram',
            date: ig.published_at || ig.created_at,
            path: '/instagram',
            image: ig.thumbnail_url,
          })),
        ]
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 6);

        setLatestItems(combined);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const heroImage = sanitizeAssetUrl(ownerProfile?.avatar_url || settings.hero_image_url);
  const profileAvatar = sanitizeAssetUrl(ownerProfile?.avatar_url);
  const instagramUrl = sanitizeExternalUrl(ownerProfile?.instagram_url || settings.instagram_url);
  const youtubeUrl = sanitizeExternalUrl(ownerProfile?.youtube_url || settings.youtube_url);
  const publicContactEmail =
    (ownerProfile?.show_contact_email ? ownerProfile.contact_email?.trim() : '') ||
    settings.contact_email?.trim() ||
    '';
  const extraProfileLinks = (ownerProfile?.social_links || []).filter((l) =>
    sanitizeExternalUrl(l.url)
  );
  const creatorName = ownerProfile?.full_name?.trim() || 'Chandan RV';
  const creatorTitle = ownerProfile?.professional_title?.trim() || 'Influencer & Video Editor';
  const creatorLocation = ownerProfile?.location?.trim() || '';
  const heroIntro =
    ownerProfile?.bio?.split('\n\n')[0]?.trim() ||
    settings.hero_subtext?.trim() ||
    'Sharing AI photo & video editing prompts, Instagram Reels techniques, CapCut & VN templates, and visual storytelling.';

  const featuredCategories = [
    {
      title: 'AI Photo Editing',
      description: 'Ready-to-copy prompts for portrait retouching, color grading, and creative edits.',
      to: '/ai-prompts/photo',
      icon: Camera,
    },
    {
      title: 'AI Video Prompts',
      description: 'Structured text-to-video and motion transformation prompts for Reels and shorts.',
      to: '/ai-prompts/video',
      icon: Film,
    },
    {
      title: 'Editing Tips',
      description: 'Step-by-step mobile and desktop editing workflows with visual breakdowns.',
      to: '/editing-tips',
      icon: Sparkles,
    },
    {
      title: 'CapCut Templates',
      description: 'Direct template links paired with walkthrough guides for fast video edits.',
      to: '/capcut-templates',
      icon: Scissors,
    },
    {
      title: 'VN Templates',
      description: 'Clean transitions, LUT styles, and beat-synced VN editor templates.',
      to: '/vn-templates',
      icon: Layers,
    },
    {
      title: 'Tutorials',
      description: 'YouTube, Instagram, and step-by-step guides covering editing and AI tools.',
      to: '/tutorials',
      icon: PlayCircle,
    },
  ];

  return (
    <>
      <SeoHead
        title={`${settings.site_title || 'CHANDAN EDITS'} – Creative Portfolio, AI Prompts & Editing Resources`}
        description={
          settings.site_description ||
          'Explore CHANDAN EDITS for AI photo and video prompts, CapCut and VN templates, Instagram Reels editing tips, and creative portfolio projects.'
        }
        breadcrumbs={[{ name: 'Home', path: '/' }]}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-[#E2E8F0]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-gradient-to-br from-[#6366F1]/10 to-[#8B5CF6]/10 blur-3xl"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#6366F1] uppercase mb-3">
                {settings.site_title || 'CHANDAN EDITS'}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#172033] leading-[1.08] headline-balance max-w-2xl">
                {creatorName}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-base sm:text-lg font-semibold text-[#6366F1]">
                <span>{creatorTitle}</span>
                {creatorLocation && (
                  <>
                    <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                    <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-[#64748B]">
                      <MapPin className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
                      <span>{creatorLocation}</span>
                    </span>
                  </>
                )}
              </div>
              <p className="mt-5 text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                {heroIntro}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  <span>View My Work</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#C7D2FE] bg-white px-5 py-3 text-sm font-semibold text-[#172033] hover:border-[#6366F1] hover:bg-[#F8FAFC] hover:text-[#6366F1] transition-colors whitespace-nowrap"
                  >
                    <Instagram className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
                    <span>Follow on Instagram</span>
                  </a>
                )}

                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-sm font-semibold text-[#172033] hover:border-[#6366F1] hover:bg-white transition-colors whitespace-nowrap"
                  >
                    <Youtube className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                    <span>Subscribe on YouTube</span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 flex items-stretch">
              <div className="relative w-full min-h-[340px] lg:min-h-[460px] rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 shadow-sm">
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center">
                  {heroImage ? (
                    <SafeImage
                      src={heroImage}
                      alt={`${creatorName} — ${creatorTitle}`}
                      loading="eager"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="p-8 text-center flex flex-col items-center justify-center h-full w-full bg-gradient-to-br from-[#F8FAFC] via-white to-[#F1F5F9]">
                      <div className="h-16 w-16 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm flex items-center justify-center mb-4">
                        <User className="h-7 w-7 text-[#6366F1]" aria-hidden="true" />
                      </div>
                      <p className="font-display text-base font-semibold text-[#172033]">
                        {settings.site_title || 'CHANDAN EDITS'}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B] max-w-xs">
                        Creator portrait will appear here once published.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              Featured Categories
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#64748B]">
              Browse curated AI editing prompts, templates, and creative guides across every format.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.to}
                  to={cat.to}
                  className="group rounded-2xl bg-white border border-[#E2E8F0] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#6366F1]/40"
                >
                  <div className="h-11 w-11 rounded-xl bg-[#F1F5F9] text-[#6366F1] flex items-center justify-center mb-4 group-hover:bg-gradient-to-r group-hover:from-[#6366F1] group-hover:to-[#8B5CF6] group-hover:text-white transition-colors">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#172033] group-hover:text-[#6366F1] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                    {cat.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="bg-white py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <div className="aspect-[4/5] max-w-[280px] mx-auto lg:mx-0 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white shadow-sm">
                {profileAvatar ? (
                  <SafeImage
                    src={profileAvatar}
                    alt={`${creatorName} — ${creatorTitle}`}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-white">
                    <User className="h-10 w-10 text-[#64748B] mb-2" aria-hidden="true" />
                    <span className="text-xs text-[#64748B]">Profile photo will appear here once published</span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase">
                About Me
              </p>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#172033]">
                  {creatorName}
                  {creatorTitle ? ` — ${creatorTitle}` : ''}
                </h2>
                {creatorLocation && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#64748B]">
                    <MapPin className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
                    <span>{creatorLocation}</span>
                  </p>
                )}
              </div>

              {ownerProfile?.bio?.trim() ? (
                <p className="text-sm sm:text-base text-[#64748B] leading-relaxed whitespace-pre-line">
                  {ownerProfile.bio}
                </p>
              ) : (
                <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                  Creator biography, skills, and creative background will appear here once published.
                </p>
              )}

              {ownerProfile?.skills && ownerProfile.skills.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  {ownerProfile.skills.map((skill, idx) => (
                    <div
                      key={`${skill}-${idx}`}
                      className="rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-xs font-semibold text-[#172033] text-center shadow-2xs"
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
                >
                  <span>Read Full Profile</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#C7D2FE] px-4 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1] hover:text-[#6366F1] transition-colors"
                  >
                    <Instagram className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
                    <span>Follow on Instagram</span>
                  </a>
                )}

                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E2E8F0] px-4 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1] hover:text-[#6366F1] transition-colors"
                  >
                    <Youtube className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
                    <span>Subscribe on YouTube</span>
                  </a>
                )}

                {extraProfileLinks.map((link, idx) => {
                  const safeUrl = sanitizeExternalUrl(link.url);
                  if (!safeUrl) return null;
                  return (
                    <a
                      key={`${link.label}-${idx}`}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1]/50 hover:text-[#6366F1] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  );
                })}

                {publicContactEmail && (
                  <a
                    href={`mailto:${publicContactEmail}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1]/50 hover:text-[#6366F1] transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
                    <span>{publicContactEmail}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Preview */}
      <section className="bg-white py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Portfolio Preview
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#64748B]">
                Selected photo edits, AI visuals, before-and-after transformations, and video works.
              </p>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] hover:text-[#4F46E5] whitespace-nowrap"
            >
              <span>View All Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <EmptyState message="No projects uploaded yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="group text-left rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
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
                      {project.category?.name && (project.published_at || project.created_at) && (
                        <span aria-hidden="true">·</span>
                      )}
                      <span className="tabular-nums">
                        {formatDate(project.published_at || project.created_at)}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#172033] group-hover:text-[#6366F1] transition-colors">
                      {project.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest AI Prompts Preview (when published) */}
      {prompts.length > 0 && (
        <section className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                  Latest AI Prompts
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#64748B]">
                  Copy ready-to-use prompts directly into your workflow.
                </p>
              </div>
              <Link
                to="/ai-prompts/photo"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] hover:text-[#4F46E5] whitespace-nowrap"
              >
                <span>Browse Prompt Library</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {prompts.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Content */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              Latest Content
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#64748B]">
              Recent AI prompts, editing tips, tutorials, templates, and Instagram updates.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-40 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : latestItems.length === 0 ? (
            <EmptyState message="No content published yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  className="group flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-all duration-200"
                >
                  {item.image && (
                    <div className="aspect-[16/9] w-full bg-[#F1F5F9] border-b border-[#E2E8F0] overflow-hidden">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1.5">
                      <span className="font-medium text-[#6366F1]">{item.kind}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDate(item.date)}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#172033] group-hover:text-[#6366F1] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#64748B] line-clamp-2">{item.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Instagram Section */}
      <section className="bg-white py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Follow My Creative Journey
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#64748B]">
                Reels, editing breakdowns, and visual posts shared on Instagram.
              </p>
            </div>
            <Link
              to="/instagram"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] hover:text-[#4F46E5] whitespace-nowrap"
            >
              <span>All Instagram Content</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : instagramPosts.length === 0 ? (
            <EmptyState message="No Instagram posts added yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {instagramPosts.map((post) => {
                const safeIg = sanitizeExternalUrl(post.instagram_url);
                return (
                  <article
                    key={post.id}
                    className="flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-[4/5] w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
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
                        <h3 className="font-display text-base font-semibold text-[#172033]">
                          {post.title}
                        </h3>
                        {post.description && (
                          <p className="mt-1.5 text-sm text-[#64748B] line-clamp-2">
                            {post.description}
                          </p>
                        )}
                      </div>
                      {safeIg && (
                        <a
                          href={safeIg}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1] hover:text-[#6366F1] transition-colors"
                        >
                          <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View on Instagram</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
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

      {/* CTA Section */}
      <section className="bg-[#F1F5F9] py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033] headline-balance">
            Let&apos;s Create Something Amazing
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-xl mx-auto">
            Have a creative collaboration, brand reel, or custom editing inquiry? Reach out directly.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              <span>Contact Me</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-sm font-semibold text-[#172033] hover:border-[#6366F1] transition-colors"
              >
                <Instagram className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
                <span>Follow on Instagram</span>
              </a>
            )}
            {youtubeUrl && (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-sm font-semibold text-[#172033] hover:border-[#6366F1] transition-colors"
              >
                <Youtube className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                <span>Subscribe on YouTube</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <PortfolioLightbox project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}
