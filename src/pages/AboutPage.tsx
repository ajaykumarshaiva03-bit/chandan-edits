import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Youtube, Mail, MapPin, ExternalLink, User, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { supabase } from '../lib/supabase';
import { formatDate, sanitizeAssetUrl, sanitizeExternalUrl } from '../lib/utils';
import { PortfolioProject } from '../types/database';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EmptyState } from '../components/EmptyState';
import { PortfolioLightbox } from '../components/PortfolioLightbox';

export function AboutPage() {
  const { settings, ownerProfile } = useSite();
  const [featuredWork, setFeaturedWork] = useState<PortfolioProject[]>([]);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('portfolio_projects')
      .select('*, category:categories(*)')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (data) setFeaturedWork(data as PortfolioProject[]);
      });
  }, []);

  const name = ownerProfile?.full_name?.trim() || 'Chandan RV';
  const title = ownerProfile?.professional_title?.trim() || 'Influencer & Video Editor';
  const location = ownerProfile?.location?.trim() || '';
  const avatarSrc = sanitizeAssetUrl(ownerProfile?.avatar_url);
  const bio = ownerProfile?.bio?.trim();
  const journey = ownerProfile?.creative_journey?.trim();
  const experience = ownerProfile?.experience?.trim();
  const skills = ownerProfile?.skills || [];
  const tools = ownerProfile?.tools || [];
  const instagramUrl = sanitizeExternalUrl(ownerProfile?.instagram_url || settings.instagram_url);
  const youtubeUrl = sanitizeExternalUrl(ownerProfile?.youtube_url || settings.youtube_url);
  const publicContactEmail =
    (ownerProfile?.show_contact_email ? ownerProfile.contact_email?.trim() : '') ||
    settings.contact_email?.trim() ||
    '';
  const extraLinks = (ownerProfile?.social_links || []).filter((l) => sanitizeExternalUrl(l.url));

  return (
    <>
      <SeoHead
        title="About Chandan"
        description={`Learn about ${name} and the creative editing studio behind ${settings.site_title || 'CHANDAN EDITS'}.`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About Chandan', path: '/about' },
        ]}
      />

      {/* Profile Introduction */}
      <section className="bg-white border-b border-[#E2E8F0] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4">
              <div className="aspect-[4/5] max-w-sm mx-auto lg:mx-0 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shadow-sm">
                {avatarSrc ? (
                  <SafeImage
                    src={avatarSrc}
                    alt={`${name} — ${title}`}
                    loading="eager"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <User className="h-12 w-12 text-[#64748B] mb-3" aria-hidden="true" />
                    <p className="text-sm font-medium text-[#172033]">Profile photo will appear here once published</p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase">
                {settings.site_title || 'CHANDAN EDITS'} · Creator Profile
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#172033]">
                {name}
              </h1>
              {title && <p className="text-lg font-semibold text-[#6366F1]">{title}</p>}
              {(location || experience) && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#64748B]">
                  {location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
                      <span>{location}</span>
                    </span>
                  )}
                  {experience && (
                    <span>
                      <strong className="font-semibold text-[#172033]">Experience:</strong> {experience}
                    </span>
                  )}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                    <span>Follow on Instagram</span>
                  </a>
                )}
                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1]"
                  >
                    <Youtube className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                    <span>Subscribe on YouTube</span>
                  </a>
                )}
                {extraLinks.map((link, idx) => {
                  const safeUrl = sanitizeExternalUrl(link.url);
                  if (!safeUrl) return null;
                  return (
                    <a
                      key={`${link.label}-${idx}`}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1]"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  );
                })}
                {publicContactEmail && (
                  <a
                    href={`mailto:${publicContactEmail}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
                    <span>{publicContactEmail}</span>
                  </a>
                )}
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1]"
                >
                  <span>Contact Me</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Creative Journey */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-7">
            <h2 className="font-display text-xl font-bold text-[#172033] mb-3">About Me</h2>
            {bio ? (
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed whitespace-pre-line">
                {bio}
              </p>
            ) : (
              <p className="text-sm text-[#64748B]">No biography added yet.</p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-7">
            <h2 className="font-display text-xl font-bold text-[#172033] mb-3">Creative Journey</h2>
            {journey ? (
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed whitespace-pre-line">
                {journey}
              </p>
            ) : (
              <p className="text-sm text-[#64748B]">No creative journey details added yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* Skills & Editing Tools */}
      <section className="bg-white border-b border-[#E2E8F0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-7">
            <h2 className="font-display text-xl font-bold text-[#172033] mb-4">
              Skills &amp; Expertise
            </h2>
            {skills.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {skills.map((skill, idx) => (
                  <li
                    key={`${skill}-${idx}`}
                    className="rounded-xl bg-white border border-[#E2E8F0] px-4 py-3 text-sm font-medium text-[#172033]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#64748B]">No skills listed yet.</p>
            )}
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-7">
            <h2 className="font-display text-xl font-bold text-[#172033] mb-4">
              Editing Tools Used
            </h2>
            {tools.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tools.map((tool, idx) => (
                  <li
                    key={`${tool}-${idx}`}
                    className="rounded-xl bg-white border border-[#E2E8F0] px-4 py-3 text-sm font-medium text-[#172033]"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#64748B]">No editing tools listed yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* Featured Creative Work */}
      <section className="bg-[#F8FAFC] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-display text-2xl font-bold text-[#172033]">
              Featured Creative Work
            </h2>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] hover:text-[#4F46E5]"
            >
              <span>Full Portfolio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredWork.length === 0 ? (
            <EmptyState message="No projects uploaded yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredWork.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="text-left rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/3] w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                    <SafeImage
                      src={project.cover_image_url}
                      alt={project.title}
                      fallbackLabel={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-[#64748B] mb-1">
                      {project.category?.name || 'Portfolio'} ·{' '}
                      <span className="tabular-nums">
                        {formatDate(project.published_at || project.created_at)}
                      </span>
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#172033]">
                      {project.title}
                    </h3>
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
