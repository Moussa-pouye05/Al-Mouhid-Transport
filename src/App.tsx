import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { PublicFooter } from './components/PublicFooter';
import { PublicHeader } from './components/PublicHeader';
import { SeoHead } from './components/SeoHead';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminQuoteDetailPage } from './pages/AdminQuoteDetailPage';
import { AdminQuotesPage } from './pages/AdminQuotesPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminTrackingDetailPage } from './pages/AdminTrackingDetailPage';
import { AdminTrackingPage } from './pages/AdminTrackingPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuoteConfirmationPage } from './pages/QuoteConfirmationPage';
import { QuoteRequestPage } from './pages/QuoteRequestPage';
import { TrackingPage } from './pages/TrackingPage';
import type { AppRoute, QuoteRequest } from './types/transport';

function parseLocation(hrefSearch: string, pathnameRaw: string): AppRoute {
  const pathname = pathnameRaw.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(hrefSearch);

  if (pathname === '/devis') {
    return {
      page: 'devis',
      preselectedVehicle: params.get('vehicule') || undefined,
    };
  }
  if (pathname === '/devis/confirmation') {
    return { page: 'devis-confirmation' };
  }
  if (pathname === '/suivi') {
    return {
      page: 'suivi',
      reference: params.get('reference') || undefined,
    };
  }
  if (pathname === '/kallahmou') {
    return { page: 'admin-dashboard' };
  }
  if (pathname === '/kallahmou/devis') {
    return { page: 'admin-devis' };
  }
  if (pathname === '/kallahmou/devis/detail') {
    return {
      page: 'admin-devis-detail',
      quoteId: params.get('id') || 'DEV-2026-0041',
    };
  }
  if (pathname === '/kallahmou/suivi') {
    return { page: 'admin-suivi' };
  }
  if (pathname === '/kallahmou/suivi/detail') {
    return {
      page: 'admin-suivi-detail',
      reference: params.get('reference') || 'AMT-2026-00125',
    };
  }
  if (pathname === '/kallahmou/parametres') {
    return { page: 'admin-parametres' };
  }

  if (pathname === '/') {
    return { page: 'accueil' };
  }

  return { page: 'not-found' };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseLocation(window.location.search, window.location.pathname)
  );
  const [lastQuote, setLastQuote] = useState<QuoteRequest | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseLocation(window.location.search, window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const normalized = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
    if (`${window.location.pathname}${window.location.search}` !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    const url = new URL(normalized, window.location.origin);
    setRoute(parseLocation(url.search, url.pathname));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Admin routes render inside AdminLayout without public header/footer
  if (route.page === 'admin-dashboard') {
    return (
      <>
        <SeoHead route={route} />
        <AdminDashboardPage onNavigate={navigate} />
      </>
    );
  }
  if (route.page === 'admin-devis') {
    return (
      <>
        <SeoHead route={route} />
        <AdminQuotesPage onNavigate={navigate} />
      </>
    );
  }
  if (route.page === 'admin-devis-detail') {
    return (
      <>
        <SeoHead route={route} />
        <AdminQuoteDetailPage quoteId={route.quoteId} onNavigate={navigate} />
      </>
    );
  }
  if (route.page === 'admin-suivi') {
    return (
      <>
        <SeoHead route={route} />
        <AdminTrackingPage onNavigate={navigate} />
      </>
    );
  }
  if (route.page === 'admin-suivi-detail') {
    return (
      <>
        <SeoHead route={route} />
        <AdminTrackingDetailPage reference={route.reference} onNavigate={navigate} />
      </>
    );
  }
  if (route.page === 'admin-parametres') {
    return (
      <>
        <SeoHead route={route} />
        <AdminSettingsPage onNavigate={navigate} />
      </>
    );
  }

  // Public routes share PublicHeader & PublicFooter
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-light-surface text-light-on-surface font-body antialiased flex flex-col">
        <SeoHead route={route} />
        <PublicHeader
          currentPage={route.page}
          onNavigate={navigate}
        />

        <main className="flex-1 flex flex-col">
          {route.page === 'accueil' && (
            <HomePage onNavigate={navigate} />
          )}
          {route.page === 'devis' && (
            <QuoteRequestPage
              preselectedVehicle={route.preselectedVehicle}
              onNavigate={navigate}
              onQuoteSubmitted={(q) => setLastQuote(q)}
            />
          )}
          {route.page === 'devis-confirmation' && (
            <QuoteConfirmationPage quote={lastQuote} onNavigate={navigate} />
          )}
          {route.page === 'suivi' && (
            <TrackingPage initialReference={route.reference} onNavigate={navigate} />
          )}
          {route.page === 'not-found' && (
            <NotFoundPage onNavigate={navigate} />
          )}
        </main>

        <PublicFooter onNavigate={navigate} />
        <FloatingWhatsAppButton />
      </div>
    </MotionConfig>
  );
}
