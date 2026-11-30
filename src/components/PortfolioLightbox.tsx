import { useEffect, useState } from 'react';
import { X, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { PortfolioProject } from '../types/database';
import { extractYouTubeEmbedUrl, formatDate, sanitizeExternalUrl } from '../lib/utils';
import { SafeImage } from './SafeImage';

interface PortfolioLightboxProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function PortfolioLightbox({ project, onClose }: PortfolioLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const [viewMode, setViewMode] = useState<'gallery' | 'compare'>('gallery');

  useEffect(() => {
    setActiveIndex(0);
    setSliderPos(50);
    if (project?.before_image_url && project?.after_image_url) {
      setViewMode('compare');
    } else {
      setViewMode('gallery');
    }
  }, [project]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const images: string[] = [];
  if (project.cover_image_url) images.push(project.cover_image_url);
  if (Array.isArray(project.gallery_images)) {
    for (const img of project.gallery_images) {
      if (img && !images.includes(img)) images.push(img);
    }
  }

  const hasCompare = Boolean(project.before_image_url && project.after_image_url);
  const embedVideoUrl = extractYouTubeEmbedUrl(project.video_url);
  const safeVideoUrl = sanitizeExternalUrl(project.video_url);
  const safeInstagramUrl = sanitizeExternalUrl(project.instagram_url);
  const dateText = formatDate(project.published_at || project.created_at);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/50 backdrop-blur-[2px] p-4 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E2E8F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E2E8F0] sticky top-0 bg-white z-10">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              {project.category?.name && <span>{project.category.name}</span>}
              {project.category?.name && dateText && <span aria-hidden="true">·</span>}
              {dateText && <span className="tabular-nums">{dateText}</span>}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#172033] truncate">
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="p-2 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {hasCompare && (
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setViewMode('compare')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'compare'
                    ? 'bg-white text-[#172033] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                Before &amp; After
              </button>
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'gallery'
                    ? 'bg-white text-[#172033] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                Gallery ({images.length})
              </button>
            </div>
          )}

          {viewMode === 'compare' && hasCompare ? (
            <div className="space-y-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] select-none">
                <SafeImage
                  src={project.after_image_url}
                  alt={`${project.title} after editing`}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <SafeImage
                    src={project.before_image_url}
                    alt={`${project.title} before editing`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
                  style={{ left: `${sliderPos}%` }}
                />
                <div className="absolute bottom-3 left-3 rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#172033] border border-[#E2E8F0]">
                  Before
                </div>
                <div className="absolute bottom-3 right-3 rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#172033] border border-[#E2E8F0]">
                  After
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#64748B] shrink-0">Compare</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Before and after comparison slider"
                  className="w-full accent-[#6366F1]"
                />
              </div>
            </div>
          ) : images.length > 0 ? (
            <div className="space-y-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <SafeImage
                  src={images[activeIndex]}
                  alt={`${project.title} image ${activeIndex + 1}`}
                  className="w-full h-full object-contain bg-[#F8FAFC]"
                />
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev - 1 + images.length) % images.length)
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#E2E8F0] text-[#172033] hover:bg-white shadow-sm"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#E2E8F0] text-[#172033] hover:bg-white shadow-sm"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`h-16 w-24 shrink-0 rounded-lg overflow-hidden border transition-all ${
                        idx === activeIndex
                          ? 'border-[#6366F1] ring-2 ring-[#6366F1]/25'
                          : 'border-[#E2E8F0] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {embedVideoUrl && (
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#E2E8F0]">
              <iframe
                src={embedVideoUrl}
                title={project.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {project.description && (
            <p className="text-sm sm:text-base text-[#172033] leading-relaxed whitespace-pre-line">
              {project.description}
            </p>
          )}

          {(safeInstagramUrl || (safeVideoUrl && !embedVideoUrl)) && (
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E2E8F0]">
              {safeInstagramUrl && (
                <a
                  href={safeInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                >
                  <span>View on Instagram</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {safeVideoUrl && !embedVideoUrl && (
                <a
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] transition-colors"
                >
                  <span>Watch Video</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
