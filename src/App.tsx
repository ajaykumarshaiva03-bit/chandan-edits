import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { InstagramPage } from './pages/InstagramPage';
import { AIPromptsPage } from './pages/AIPromptsPage';
import { EditingTipsPage } from './pages/EditingTipsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { TutorialsPage } from './pages/TutorialsPage';
import { ContactPage } from './pages/ContactPage';
import { OwnerLoginPage } from './pages/owner/OwnerLoginPage';
import { OwnerDashboardPage } from './pages/owner/OwnerDashboardPage';

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase">404</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#172033]">Page Not Found</h1>
      <p className="mt-3 text-sm text-[#64748B]">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SiteProvider>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/portfolio" element={<PortfolioPage />} />
                <Route path="/instagram" element={<InstagramPage />} />
                <Route path="/ai-prompts" element={<Navigate to="/ai-prompts/photo" replace />} />
                <Route path="/ai-prompts/photo" element={<AIPromptsPage group="photo" />} />
                <Route path="/ai-prompts/video" element={<AIPromptsPage group="video" />} />
                <Route path="/ai-prompts/image" element={<AIPromptsPage group="image" />} />
                <Route path="/editing-tips" element={<EditingTipsPage />} />
                <Route path="/editing-tips/:slug" element={<EditingTipsPage />} />
                <Route path="/capcut-templates" element={<TemplatesPage platform="capcut" />} />
                <Route path="/vn-templates" element={<TemplatesPage platform="vn" />} />
                <Route path="/tutorials" element={<TutorialsPage />} />
                <Route path="/tutorials/:slug" element={<TutorialsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Separate Private Owner Auth & CMS Routes */}
              <Route path="/owner" element={<Navigate to="/owner/login" replace />} />
              <Route path="/owner/login" element={<OwnerLoginPage />} />
              <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
              <Route path="/owner/dashboard/*" element={<OwnerDashboardPage />} />
            </Routes>
          </SiteProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
