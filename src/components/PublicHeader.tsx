import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { BRAND_CONTACT } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

interface PublicHeaderProps {
  currentPage: string;
  onNavigate: (path: string) => void;
}

export function PublicHeader({
  currentPage,
  onNavigate,
}: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleAnchorOrRoute = (path: string, anchorId?: string) => {
    setMobileMenuOpen(false);
    if (anchorId && currentPage === 'accueil') {
      const el = document.getElementById(anchorId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    onNavigate(path);
    if (anchorId) {
      window.setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
    }
  };

  const handleQuoteAction = () => {
    setMobileMenuOpen(false);
    onNavigate('/devis');
  };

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
          <a
            href="/#accueil"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorOrRoute('/', 'accueil');
            }}
            className={`font-label text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              currentPage === 'accueil'
                ? 'text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Accueil
          </a>
          <a
            href="/#vehicules"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorOrRoute('/', 'vehicules');
            }}
            className="font-label text-[15px] font-semibold text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 transition-colors"
          >
            Nos véhicules
          </a>
          <a
            href="/#a-propos"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorOrRoute('/', 'a-propos');
            }}
            className="font-label text-[15px] font-semibold text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 transition-colors"
          >
            À propos
          </a>
          <a
            href="/suivi"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorOrRoute('/suivi');
            }}
            className={`font-label text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              currentPage === 'suivi'
                ? 'text-light-secondary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Suivi
          </a>
          <a
            href="/#contact"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorOrRoute('/', 'contact');
            }}
            className="font-label text-[15px] font-semibold text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 transition-colors"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3 : Actions Header */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={BRAND_CONTACT.phoneHref}
            className="hidden md:inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-[15px] font-semibold transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy whitespace-nowrap shrink-0"
          >
            <Phone className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
            <span className="tabular-nums">{BRAND_CONTACT.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={handleQuoteAction}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-[15px] font-semibold transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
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
          <nav aria-label="Navigation mobile" className="flex flex-col gap-3">
            <a
              href="/#accueil"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorOrRoute('/', 'accueil');
              }}
              className="font-label text-[15px] font-semibold text-light-on-surface py-1.5"
            >
              Accueil
            </a>
            <a
              href="/#vehicules"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorOrRoute('/', 'vehicules');
              }}
              className="font-label text-[15px] font-semibold text-light-on-surface-variant py-1.5"
            >
              Nos véhicules
            </a>
            <a
              href="/#a-propos"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorOrRoute('/', 'a-propos');
              }}
              className="font-label text-[15px] font-semibold text-light-on-surface-variant py-1.5"
            >
              À propos
            </a>
            <a
              href="/suivi"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorOrRoute('/suivi');
              }}
              className="font-label text-[15px] font-semibold text-light-secondary py-1.5"
            >
              Suivre mon transport
            </a>
            <a
              href="/#contact"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorOrRoute('/', 'contact');
              }}
              className="font-label text-[15px] font-semibold text-light-on-surface-variant py-1.5"
            >
              Contact
            </a>
            <a
              href={BRAND_CONTACT.phoneHref}
              className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-[15px] font-semibold"
            >
              <Phone className="w-4 h-4 text-light-secondary" aria-hidden="true" />
              <span className="tabular-nums">{BRAND_CONTACT.phoneDisplay}</span>
            </a>
            <button
              type="button"
              onClick={handleQuoteAction}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary font-label text-[15px] font-semibold"
            >
              Demander un devis
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
