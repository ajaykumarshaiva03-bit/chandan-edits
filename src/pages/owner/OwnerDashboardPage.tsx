import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCog,
  Briefcase,
  Instagram,
  Sparkles,
  Lightbulb,
  PlayCircle,
  Scissors,
  Layers,
  Image as ImageIcon,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { SeoHead } from '../../components/SeoHead';
import { OverviewSection } from '../../components/owner/OverviewSection';
import { ProfileManagerSection } from '../../components/owner/ProfileManagerSection';
import { PortfolioManagerSection } from '../../components/owner/PortfolioManagerSection';
import { InstagramManagerSection } from '../../components/owner/InstagramManagerSection';
import { PromptsManagerSection } from '../../components/owner/PromptsManagerSection';
import { TipsManagerSection } from '../../components/owner/TipsManagerSection';
import { TutorialsManagerSection } from '../../components/owner/TutorialsManagerSection';
import { TemplatesManagerSection } from '../../components/owner/TemplatesManagerSection';
import { MediaLibrarySection } from '../../components/owner/MediaLibrarySection';
import { MessagesSection } from '../../components/owner/MessagesSection';
import { WebsiteSettingsSection } from '../../components/owner/WebsiteSettingsSection';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Edit Profile', icon: UserCog },
  { id: 'portfolio', label: 'Portfolio Manager', icon: Briefcase },
  { id: 'instagram', label: 'Instagram Posts', icon: Instagram },
  { id: 'prompts', label: 'AI Prompts', icon: Sparkles },
  { id: 'tips', label: 'Editing Tips', icon: Lightbulb },
  { id: 'tutorials', label: 'Tutorials', icon: PlayCircle },
  { id: 'capcut', label: 'CapCut Templates', icon: Scissors },
  { id: 'vn', label: 'VN Templates', icon: Layers },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export function OwnerDashboardPage() {
  const { user, isOwner, loading, signOut } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-[#64748B]">
        Verifying owner session...
      </div>
    );
  }

  if (!user || !isOwner) {
    return <Navigate to="/owner/login" replace />;
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/owner/login', { replace: true });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewSection onNavigate={setActiveTab} />;
      case 'profile':
        return <ProfileManagerSection />;
      case 'portfolio':
        return <PortfolioManagerSection />;
      case 'instagram':
        return <InstagramManagerSection />;
      case 'prompts':
        return <PromptsManagerSection />;
      case 'tips':
        return <TipsManagerSection />;
      case 'tutorials':
        return <TutorialsManagerSection />;
      case 'capcut':
        return <TemplatesManagerSection platform="capcut" />;
      case 'vn':
        return <TemplatesManagerSection platform="vn" />;
      case 'media':
        return <MediaLibrarySection />;
      case 'messages':
        return <MessagesSection />;
      case 'settings':
        return <WebsiteSettingsSection />;
      default:
        return <OverviewSection onNavigate={setActiveTab} />;
    }
  };

  const currentLabel = SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] flex">
      <SeoHead title="Owner Dashboard" description="Private CMS Dashboard" noIndex />

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#172033]/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-white border-r border-[#E2E8F0] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#E2E8F0] flex items-center justify-between">
          <span className="font-display text-base font-extrabold tracking-tight text-[#172033] truncate">
            {settings.site_title || 'CHANDAN EDITS'}
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[#64748B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Owner Dashboard Navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors text-left ${
                  active
                    ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-[#DC2626]/5 transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#172033]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <p className="text-xs sm:text-sm text-[#64748B] truncate">
              Owner Studio <span aria-hidden="true">/</span>{' '}
              <span className="font-semibold text-[#172033]">{currentLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#64748B] truncate max-w-[200px]">
              {user.email}
            </span>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#172033] hover:border-[#6366F1] whitespace-nowrap"
            >
              <span>View Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
