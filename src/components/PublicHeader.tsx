import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface PublicHeaderProps {
  currentPage: string;
  onNavigate: (path: string) => void;
}

type NavItemId = 'accueil' | 'vehicules' | 'a-propos' | 'suivi' | 'contact';

interface NavItem {
  id: NavItemId;
  label: string;
  mobileLabel?: string;
  href: string;
  path: string;
  anchorId?: Exclude<NavItemId, 'suivi'>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'accueil', label: 'Accueil', href: '/#accueil', path: '/', anchorId: 'accueil' },
  {
    id: 'vehicules',
    label: 'Nos véhicules',
    href: '/#vehicules',
    path: '/',
    anchorId: 'vehicules',
  },
  { id: 'a-propos', label: 'À propos', href: '/#a-propos', path: '/', anchorId: 'a-propos' },
  { id: 'suivi', label: 'Suivi', mobileLabel: 'Suivre mon transport', href: '/suivi', path: '/suivi' },
  { id: 'contact', label: 'Contact', href: '/#contact', path: '/', anchorId: 'contact' },
];

const HOME_SECTIONS: Array<Exclude<NavItemId, 'suivi'>> = [
  'accueil',
  'vehicules',
  'a-propos',
  'contact',
];

export function PublicHeader({
  currentPage,
  onNavigate,
}: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHomeSection, setActiveHomeSection] = useState<Exclude<NavItemId, 'suivi'>>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (HOME_SECTIONS.includes(hash as Exclude<NavItemId, 'suivi'>)) {
        return hash as Exclude<NavItemId, 'suivi'>;
      }
    }
    return 'accueil';
  });

  const scrollLockUntilRef = useRef<number>(0);

  const activeNavId: NavItemId | null =
    currentPage === 'suivi'
      ? 'suivi'
      : currentPage === 'accueil'
        ? activeHomeSection
        : null;

  useEffect(() => {
    if (currentPage !== 'accueil') return;

    let rafId: number | null = null;

    const updateActiveSection = () => {
      rafId = null;
      if (Date.now() < scrollLockUntilRef.current) return;

      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollY < 40) {
        setActiveHomeSection('accueil');
        return;
      }

      const contactEl = document.getElementById('contact');
      const isNearBottom = scrollY + viewportHeight >= docHeight - 80;
      const isContactInView =
        contactEl !== null && contactEl.getBoundingClientRect().top <= viewportHeight * 0.65;

      if (isNearBottom || isContactInView) {
        setActiveHomeSection('contact');
        return;
      }

      const triggerOffset = scrollY + 140;
      let matched: Exclude<NavItemId, 'suivi'> = 'accueil';

      for (const sectionId of HOME_SECTIONS) {
        if (sectionId === 'contact') continue;
        const el = document.getElementById(sectionId);
        if (!el) continue;
        const sectionTop = el.getBoundingClientRect().top + scrollY;
        if (sectionTop <= triggerOffset) {
          matched = sectionId;
        }
      }

      setActiveHomeSection(matched);
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [currentPage]);

  const scrollToSection = (anchorId: Exclude<NavItemId, 'suivi'>) => {
    if (anchorId === 'accueil') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(anchorId);
    if (!el) return;
    const headerOffset = 80;
    const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const handleAnchorOrRoute = (path: string, anchorId?: Exclude<NavItemId, 'suivi'>) => {
    setMobileMenuOpen(false);
    if (anchorId) {
      setActiveHomeSection(anchorId);
      scrollLockUntilRef.current = Date.now() + 750;
    }

    if (anchorId && currentPage === 'accueil') {
      scrollToSection(anchorId);
      return;
    }

    onNavigate(path);
    if (anchorId) {
      window.setTimeout(() => {
        scrollToSection(anchorId);
      }, 120);
    }
  };

  const handleQuoteAction = () => {
    setMobileMenuOpen(false);
    onNavigate('/devis');
  };

  const isQuoteActive = currentPage === 'devis' || currentPage === 'devis-confirmation';

  return (
    <header className="sticky top-0 z-40 w-full bg-light-surface border-b border-light-outline-variant/60">
      <div className="max-w-[1280px] mx-auto px-6 h-20 flex items-center justify-between gap-6">
        {/* Zone 1 : Logo MT + Nom */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleAnchorOrRoute('/', 'accueil');
          }}
          className="flex items-center gap-3.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded-sm"
        >
          <BrandLogo className="h-8 w-auto" />
          <div className="flex flex-col">
            <span className="font-headline text-lg font-semibold text-brand-navy tracking-tight leading-none whitespace-nowrap">
              AL MOUHID
            </span>
            <span className="font-label text-[11px] font-medium text-light-secondary tracking-widest uppercase mt-0.5 whitespace-nowrap">
              TRANSPORT
            </span>
          </div>
        </a>

        {/* Zone 2 : Navigation Desktop */}
        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? (item.anchorId ? 'location' : 'page') : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchorOrRoute(item.path, item.anchorId);
                }}
                className={`relative py-2 font-label text-[15px] whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2.5px] after:rounded-full after:transition-transform after:duration-200 after:origin-center ${
                  isActive
                    ? 'font-bold text-light-secondary after:bg-brand-gold after:scale-x-100'
                    : 'font-semibold text-light-on-surface-variant hover:text-brand-navy after:bg-brand-gold/50 after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3 : Actions Header */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleQuoteAction}
            aria-current={isQuoteActive ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded font-label text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer ${
              isQuoteActive
                ? 'bg-brand-gold text-on-brand-gold hover:brightness-105'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            <span>Demander un devis</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation Mobile */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-light-outline-variant/60 bg-light-surface px-6 py-5">
          <nav aria-label="Navigation mobile" className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? (item.anchorId ? 'location' : 'page') : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleAnchorOrRoute(item.path, item.anchorId);
                  }}
                  className={`font-label text-[15px] py-2 pl-3 rounded-r border-l-[3px] transition-colors ${
                    isActive
                      ? 'font-bold text-light-secondary bg-brand-gold/10 border-brand-gold'
                      : 'font-semibold text-light-on-surface-variant border-transparent hover:text-brand-navy hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.mobileLabel ?? item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={handleQuoteAction}
              aria-current={isQuoteActive ? 'page' : undefined}
              className={`mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded font-label text-[15px] font-semibold ${
                isQuoteActive
                  ? 'bg-brand-gold text-on-brand-gold'
                  : 'bg-light-primary text-light-on-primary'
              }`}
            >
              Demander un devis
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
