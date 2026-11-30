import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ChevronDown, Menu, Search, X, Instagram, Youtube, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { sanitizeAssetUrl, sanitizeExternalUrl } from '../lib/utils';
import { GlobalSearchModal } from './GlobalSearchModal';
import { SafeImage } from './SafeImage';

export function PublicLayout() {
  const { settings, ownerProfile } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [promptsDropdown, setPromptsDropdown] = useState(false);
  const [templatesDropdown, setTemplatesDropdown] = useState(false);

  const brandName = settings.site_title || 'CHANDAN EDITS';
  const safeLogo = sanitizeAssetUrl(settings.logo_url);
  const instagramUrl = sanitizeExternalUrl(ownerProfile?.instagram_url || settings.instagram_url);
  const youtubeUrl = sanitizeExternalUrl(ownerProfile?.youtube_url || settings.youtube_url);
  const contactEmail =
    (ownerProfile?.show_contact_email ? ownerProfile.contact_email?.trim() : '') ||
    settings.contact_email?.trim() ||
    '';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
      isActive ? 'text-[#6366F1]' : 'text-[#64748B] hover:text-[#172033]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#172033]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] rounded-lg"
          >
            {safeLogo && (
              <span className="h-8 w-8 rounded-lg overflow-hidden border border-[#E2E8F0] shrink-0">
                <SafeImage src={safeLogo} alt={brandName} className="w-full h-full object-cover" loading="eager" />
              </span>
            )}
            <span className="font-display text-lg font-extrabold tracking-tight text-[#172033] whitespace-nowrap">
              {brandName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/portfolio" className={navLinkClass}>
              Portfolio
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setPromptsDropdown(true)}
              onMouseLeave={() => setPromptsDropdown(false)}
            >
              <button
                type="button"
                onClick={() => setPromptsDropdown((prev) => !prev)}
                aria-expanded={promptsDropdown}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#64748B] hover:text-[#172033] whitespace-nowrap shrink-0 transition-colors py-2"
              >
                <span>AI Prompts</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {promptsDropdown && (
                <div className="absolute left-0 top-full pt-1 w-60 z-50">
                  <div className="rounded-xl bg-white border border-[#E2E8F0] shadow-lg p-1.5">
                    <Link
                      to="/ai-prompts/photo"
                      onClick={() => setPromptsDropdown(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC] hover:text-[#6366F1]"
                    >
                      AI Photo Editing Prompts
                    </Link>
                    <Link
                      to="/ai-prompts/video"
                      onClick={() => setPromptsDropdown(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC] hover:text-[#6366F1]"
                    >
                      AI Video Prompts
                    </Link>
                    <Link
                      to="/ai-prompts/image"
                      onClick={() => setPromptsDropdown(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC] hover:text-[#6366F1]"
                    >
                      AI Image Generation Prompts
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/editing-tips" className={navLinkClass}>
              Editing Tips
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setTemplatesDropdown(true)}
              onMouseLeave={() => setTemplatesDropdown(false)}
            >
              <button
                type="button"
                onClick={() => setTemplatesDropdown((prev) => !prev)}
                aria-expanded={templatesDropdown}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#64748B] hover:text-[#172033] whitespace-nowrap shrink-0 transition-colors py-2"
              >
                <span>Templates</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {templatesDropdown && (
                <div className="absolute left-0 top-full pt-1 w-52 z-50">
                  <div className="rounded-xl bg-white border border-[#E2E8F0] shadow-lg p-1.5">
                    <Link
                      to="/capcut-templates"
                      onClick={() => setTemplatesDropdown(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC] hover:text-[#6366F1]"
                    >
                      CapCut Templates
                    </Link>
                    <Link
                      to="/vn-templates"
                      onClick={() => setTemplatesDropdown(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC] hover:text-[#6366F1]"
                    >
                      VN Templates
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/tutorials" className={navLinkClass}>
              Tutorials
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Actions: Search + Admin Login + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search resources"
              className="inline-flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              to="/owner/login"
              className="inline-flex items-center justify-center rounded-lg border border-[#C7D2FE] bg-white px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-xs font-semibold text-[#6366F1] hover:border-[#6366F1] hover:bg-[#EEF2FF] hover:-translate-y-px hover:shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]"
            >
              Admin Login
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-lg border border-[#E2E8F0] bg-white text-[#172033] hover:bg-[#F8FAFC] transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <nav
            className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-1"
            aria-label="Mobile Navigation"
          >
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About Chandan' },
              { to: '/portfolio', label: 'My Portfolio' },
              { to: '/instagram', label: 'Instagram Content' },
              { to: '/ai-prompts/photo', label: 'AI Photo Editing Prompts' },
              { to: '/ai-prompts/video', label: 'AI Video Prompts' },
              { to: '/ai-prompts/image', label: 'AI Image Generation Prompts' },
              { to: '/editing-tips', label: 'Editing Tips & Tricks' },
              { to: '/capcut-templates', label: 'CapCut Templates' },
              { to: '/vn-templates', label: 'VN Templates' },
              { to: '/tutorials', label: 'Tutorials' },
              { to: '/contact', label: 'Contact Me' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[#F1F5F9] text-[#6366F1]'
                      : 'text-[#172033] hover:bg-[#F8FAFC]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-[#E2E8F0]">
              <Link
                to="/owner/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center w-full rounded-lg border border-[#C7D2FE] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#6366F1] hover:border-[#6366F1] hover:bg-[#EEF2FF] transition-all duration-150"
              >
                Admin Login
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                {safeLogo && (
                  <span className="h-8 w-8 rounded-lg overflow-hidden border border-[#E2E8F0]">
                    <SafeImage src={safeLogo} alt={brandName} className="w-full h-full object-cover" />
                  </span>
                )}
                <span className="font-display text-lg font-extrabold tracking-tight text-[#172033]">
                  {brandName}
                </span>
              </Link>
              {settings.footer_description ? (
                <p className="text-sm text-[#64748B] leading-relaxed max-w-md">
                  {settings.footer_description}
                </p>
              ) : (
                <p className="text-sm text-[#64748B] leading-relaxed max-w-md">
                  Creative portfolio, AI photo &amp; video prompts, mobile editing tips, tutorials, and CapCut &amp; VN templates.
                </p>
              )}

              {(instagramUrl || youtubeUrl || contactEmail) && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] hover:border-[#6366F1] hover:text-[#6366F1] transition-colors"
                    >
                      <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Instagram</span>
                    </a>
                  )}
                  {youtubeUrl && (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] hover:border-[#6366F1] hover:text-[#6366F1] transition-colors"
                    >
                      <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>YouTube</span>
                    </a>
                  )}
                  {contactEmail && (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] hover:border-[#6366F1] hover:text-[#6366F1] transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{contactEmail}</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-display text-sm font-semibold text-[#172033]">Explore</h3>
              <ul className="space-y-2 text-sm text-[#64748B]">
                <li><Link to="/" className="hover:text-[#172033] transition-colors">Home</Link></li>
                <li><Link to="/about" className="hover:text-[#172033] transition-colors">About Chandan</Link></li>
                <li><Link to="/portfolio" className="hover:text-[#172033] transition-colors">My Portfolio</Link></li>
                <li><Link to="/instagram" className="hover:text-[#172033] transition-colors">Instagram Content</Link></li>
                <li><Link to="/contact" className="hover:text-[#172033] transition-colors">Contact Me</Link></li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="font-display text-sm font-semibold text-[#172033]">Resources</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#64748B]">
                <li><Link to="/ai-prompts/photo" className="hover:text-[#172033] transition-colors">AI Photo Prompts</Link></li>
                <li><Link to="/ai-prompts/video" className="hover:text-[#172033] transition-colors">AI Video Prompts</Link></li>
                <li><Link to="/ai-prompts/image" className="hover:text-[#172033] transition-colors">AI Image Prompts</Link></li>
                <li><Link to="/editing-tips" className="hover:text-[#172033] transition-colors">Editing Tips &amp; Tricks</Link></li>
                <li><Link to="/capcut-templates" className="hover:text-[#172033] transition-colors">CapCut Templates</Link></li>
                <li><Link to="/vn-templates" className="hover:text-[#172033] transition-colors">VN Templates</Link></li>
                <li><Link to="/tutorials" className="hover:text-[#172033] transition-colors">Tutorials</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
            <p>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</p>
            <p>Editorial Light Studio</p>
          </div>
        </div>
      </footer>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
