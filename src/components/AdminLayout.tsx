import { useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldAlert,
  Truck,
  X,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { BrandLogo } from './BrandLogo';

interface AdminLayoutProps {
  activeSection: 'dashboard' | 'devis' | 'suivi' | 'parametres';
  topbarOverline?: string;
  topbarTitle: string;
  topbarActions?: ReactNode;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export function AdminLayout({
  activeSection,
  topbarOverline = 'Espace Administrateur AL MOUHID TRANSPORT',
  topbarTitle,
  topbarActions,
  onNavigate,
  children,
}: AdminLayoutProps) {
  const {
    authReady,
    user,
    isAdmin,
    adminCheckLoading,
    authError,
    signInWithEmail,
    signInWithGoogle,
    signOut,
  } = useFirebase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submittingEmail, setSubmittingEmail] = useState(false);

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setSubmittingEmail(true);
    try {
      await signInWithEmail(email, password);
    } finally {
      setSubmittingEmail(false);
    }
  };

  if (!authReady || adminCheckLoading) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-lg bg-light-surface border border-light-outline-variant p-8 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-7 w-auto" />
            <span className="font-headline text-lg text-brand-navy">
              Espace Administrateur
            </span>
          </div>
          <div className="h-3 w-2/3 rounded bg-light-surface-container animate-pulse" />
          <div className="h-10 w-full rounded bg-light-surface-container animate-pulse" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-lg bg-light-surface border border-light-outline-variant p-8 flex flex-col gap-6 shadow-sm">
          <div className="flex items-center gap-3.5 pb-4 border-b border-light-outline-variant/60">
            <BrandLogo className="h-8 w-auto" />
            <div className="flex flex-col">
              <span className="font-headline text-lg text-brand-navy leading-none">
                AL MOUHID TRANSPORT
              </span>
              <span className="font-label text-xs text-light-secondary uppercase tracking-wider mt-1">
                Espace Administrateur
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 text-brand-navy font-title font-semibold text-xl">
              <Lock className="w-5 h-5 text-light-secondary" aria-hidden="true" />
              <h1>Connexion requise</h1>
            </div>
            <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
              Connectez-vous avec votre compte administrateur autorisé pour gérer les demandes de
              devis et les numéros de suivi.
            </p>
          </div>

          {authError && (
            <p className="font-body text-sm text-light-error bg-light-error/10 border border-light-error/30 rounded px-3 py-2">
              {authError}
            </p>
          )}

          <form onSubmit={handleEmailLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-email"
                className="font-label text-sm font-semibold text-light-on-surface"
              >
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@almouhidtransport.sn"
                  className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm py-2.5 pl-10 pr-3.5 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy placeholder:text-light-on-surface-variant/60"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="font-label text-sm font-semibold text-light-on-surface"
              >
                Mot de passe
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm py-2.5 pl-10 pr-10 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy placeholder:text-light-on-surface-variant/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded flex items-center justify-center text-light-on-surface-variant hover:text-brand-navy cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingEmail}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-brand-navy text-brand-white font-label text-[15px] font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
            >
              <span>{submittingEmail ? 'Connexion…' : 'Se connecter'}</span>
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-light-outline-variant/60" />
            <span className="font-label text-xs text-light-on-surface-variant uppercase">
              ou
            </span>
            <div className="h-px flex-1 bg-light-outline-variant/60" />
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded border border-brand-gold/60 bg-light-surface text-brand-navy font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <span>Se connecter avec Google</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Retour au site public</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-lg bg-light-surface border border-light-error/40 p-8 flex flex-col gap-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded bg-light-error/10 text-light-error flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-xl text-light-on-surface">
                Accès administrateur refusé
              </h1>
              <p className="font-body text-sm text-light-on-surface-variant">
                Le compte <span className="font-semibold">{user.email}</span> ne dispose pas des
                autorisations requises pour accéder à l&apos;administration.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold hover:bg-light-primary-container cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Changer de compte</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low cursor-pointer"
            >
              <span>Retour au site</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminLayoutProps['activeSection'];
    label: string;
    path: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'dashboard', label: 'Tableau de bord', path: '/kallahmou', icon: LayoutDashboard },
    { id: 'devis', label: 'Demandes de devis', path: '/kallahmou/devis', icon: FileText },
    { id: 'suivi', label: 'Gestion du suivi', path: '/kallahmou/suivi', icon: Truck },
    { id: 'parametres', label: 'Paramètres', path: '/kallahmou/parametres', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-light-surface-container-low text-light-on-surface font-body antialiased flex flex-col lg:flex-row">
      {/* MENU LATÉRAL ADMINISTRATEUR (SIDEBAR) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 bg-brand-navy text-brand-white flex-col justify-between border-r border-brand-white/10 min-h-screen">
        <div className="flex flex-col gap-6 p-6">
          {/* Logo & Titre Admin */}
          <a
            href="/kallahmou"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/kallahmou');
            }}
            className="flex items-center gap-3 pb-4 border-b border-brand-white/15"
          >
            <div className="bg-brand-white p-1.5 rounded-sm inline-flex items-center justify-center shrink-0">
              <BrandLogo className="h-7 w-auto" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-lg text-brand-white leading-none truncate">
                AL MOUHID
              </span>
              <span className="font-label text-xs text-brand-gold tracking-wider uppercase mt-0.5">
                Administration
              </span>
            </div>
          </a>

          {/* Navigation latérale */}
          <nav aria-label="Menu administrateur" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-left font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-gold text-on-brand-gold'
                      : 'text-light-on-primary-container hover:bg-brand-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6 border-t border-brand-white/15 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/suivi')}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded border border-brand-white/25 text-brand-white font-label text-xs font-semibold hover:bg-brand-white/10 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-brand-gold shrink-0" aria-hidden="true" />
            <span>Page publique de suivi</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded text-light-on-primary-container font-label text-xs font-semibold hover:text-brand-gold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Retour au site</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded text-light-on-primary-container/80 font-label text-xs font-semibold hover:text-brand-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 w-full bg-light-surface border-b border-light-outline-variant/60">
          <div className="px-6 h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Ouvrir le menu administrateur"
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low shrink-0 cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-xs font-medium text-light-secondary uppercase tracking-wider truncate">
                  {topbarOverline}
                </span>
                <h1 className="font-headline text-xl text-light-on-surface truncate">
                  {topbarTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {topbarActions}
            </div>
          </div>

          {/* Menu Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-light-outline-variant/60 bg-brand-navy text-brand-white px-6 py-4 flex flex-col gap-3">
              <nav aria-label="Menu administrateur mobile" className="grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(item.path);
                      }}
                      className={`px-3 py-2 rounded text-left font-label text-sm font-semibold cursor-pointer ${
                        isActive
                          ? 'bg-brand-gold text-on-brand-gold'
                          : 'text-light-on-primary-container hover:bg-brand-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
              <div className="flex items-center justify-between pt-2 border-t border-brand-white/15">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('/');
                  }}
                  className="text-xs font-label font-semibold text-light-on-primary-container hover:text-brand-gold"
                >
                  Retour au site
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="text-xs font-label font-semibold text-brand-gold"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 p-6 pb-20 flex flex-col gap-6 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
