import { useLayoutEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthProvider } from './context/AuthProvider';
import { useAuth } from './context/AuthContext';
import { ThemeProvider as UIThemeProvider } from './context/ThemeProvider';
import { createBrowserRouter, RouterProvider, ScrollRestoration, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// Layout & Global Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import CustomerService from './components/CustomerService';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import PublicAssessments from './pages/PublicAssessments';
import Resources from './pages/Resources';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Experts from './pages/Experts';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import Dashboard from './pages/Dashboard';
import FullAnalysisReport from './pages/FullAnalysisReport';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import MedicalDisclaimer from './pages/MedicalDisclaimer';

// Dedicated Feature Pages
import ChatPage from './pages/ChatPage';
import DailyCheckInPage from './pages/DailyCheckInPage';
import ZenQuestPage from './pages/ZenQuestPage';

import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';

// Admin
import { AdminAuthProvider } from './admin/context/AdminAuthProvider';
import { useAdminAuth } from './admin/context/AdminAuthContext';
import AdminLogin from './admin/AdminLogin';
import AdminApp from './admin/AdminApp';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen bg-bg flex items-center justify-center text-text-primary">Loading...</div>;
  }

  if (!user) {
    return <EntryPage login />;
  }

  return children;
};

const AdminProtectedRoute = ({ children }) => {
  const { admin, loading } = useAdminAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg)',
        color: 'var(--color-text-primary)'
      }}>
        Loading...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

function EntryPage({ login = false }) {
  const { openAuth } = useAuth();
  const { t, i18n } = useTranslation();
  const hi = i18n.language.startsWith('hi');
  return <section className="min-h-[75vh] pt-32 pb-12 px-5 grid place-items-center text-center">
    <div className="bg-surface rounded-3xl border border-border p-8 max-w-lg">
      <h1 className="text-3xl font-bold">{login ? (hi ? 'जारी रखने के लिए लॉगिन करें' : 'Sign in to continue') : (hi ? 'पेज नहीं मिला' : 'Page not found')}</h1>
      <p className="my-5 text-text-secondary">{login
        ? (hi ? 'लॉगिन करते ही आपका चुना हुआ पेज खुलेगा।' : 'Your selected page will open as soon as you sign in.')
        : (hi ? 'इस लिंक की जाँच करें या होम पर जाएँ।' : 'Check the link or choose a destination below.')}</p>
      <div className="flex flex-wrap gap-5 justify-center items-center">
        {login && <button className="nav-cta" onClick={() => openAuth()}>{t('auth.signIn')}</button>}
        <Link className="underline" to="/">{t('navbar.home')}</Link>
        <Link className="underline" to="/assessments">{t('navbar.assessments')}</Link>
      </div>
    </div>
  </section>;
}

const AppContent = () => {
  const { pathname, search } = useLocation();
  const { authMode } = useAuth();
  useLayoutEffect(() => {
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);
  const focused = pathname.startsWith('/dashboard') || ['/chat', '/checkin', '/zenquest'].includes(pathname);
  return (
    <div className="app-shell min-h-screen flex flex-col bg-bg text-text-primary transition-colors duration-300">
      <Navbar key={pathname} />
      <main id="main" tabIndex={-1} className="flex-grow outline-none">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/assessments" element={<PublicAssessments />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/experts" element={<Experts />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/medical-disclaimer" element={<MedicalDisclaimer />} />
          
          {/* Auth System Routes */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Dedicated Feature Routes */}
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/ai-chat" element={<Navigate to="/chat" replace />} />
          <Route path="/checkin" element={<DailyCheckInPage />} />
          <Route path="/daily-checkin" element={<Navigate to="/checkin" replace />} />
          <Route path="/zenquest" element={<ZenQuestPage />} />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard key={search} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/analysis" 
            element={
              <ProtectedRoute>
                <FullAnalysisReport />
              </ProtectedRoute>
            } 
          />
          
          {/* Fallback — exclude /admin paths so they don't get caught here */}
          <Route path="*" element={<EntryPage />} />
        </Routes>
      </main>
      <Footer />
      {!focused && <CustomerService key={`support-${pathname}`} />}
      {authMode && <AuthModal key={authMode} />}
    </div>
  );
};

function Layout() {
  return (
    <HelmetProvider>
      <ScrollRestoration />
        <UIThemeProvider>
          <AuthProvider>
            <Routes>
              {/* Admin Routes — separate layout, no main Navbar/Footer */}
              <Route path="/admin/login" element={
                <AdminAuthProvider>
                  <AdminLogin />
                </AdminAuthProvider>
              } />
              <Route path="/admin/*" element={
                <AdminAuthProvider>
                  <AdminProtectedRoute>
                    <AdminApp />
                  </AdminProtectedRoute>
                </AdminAuthProvider>
              } />

              {/* All other routes go through the main AppContent layout */}
              <Route path="/*" element={<AppContent />} />
            </Routes>
          </AuthProvider>
        </UIThemeProvider>

    </HelmetProvider>
  );
}

const router = createBrowserRouter([{ path: '*', element: <Layout /> }]);

export default function App() {
  return <RouterProvider router={router} />;
}
