import { Mail, MessageCircle, Phone } from 'lucide-react';
import { BRAND_CONTACT } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

interface PublicFooterProps {
  onNavigate: (path: string) => void;
}

export function PublicFooter({ onNavigate }: PublicFooterProps) {
  const goAnchor = (anchorId: string) => {
    onNavigate('/');
    window.setTimeout(() => {
      const el = document.getElementById(anchorId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <footer
      id="contact"
      className="w-full bg-brand-navy border-t border-brand-white/15 text-brand-white py-12 lg:py-16"
    >
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Colonne 1 : Logo AMT & Slogan */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <div className="bg-brand-white p-2 rounded-sm inline-flex items-center justify-center shrink-0">
                <BrandLogo className="h-7 w-auto" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-lg text-brand-white leading-none">
                  AL MOUHID TRANSPORT
                </span>
                <span className="font-label text-xs text-brand-gold tracking-wider mt-1">
                  AMT
                </span>
              </div>
            </div>
            <p className="font-body text-base text-light-on-primary-container italic">
              « Partout au Sénégal, vos bagages voyagent en sécurité »
            </p>
          </div>

          {/* Colonne 2 : Navigation */}
          <div className="flex flex-col gap-4">
            <h3 className="font-title text-lg font-semibold text-brand-white">
              Navigation
            </h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <a
                  href="/#accueil"
                  onClick={(e) => {
                    e.preventDefault();
                    goAnchor('accueil');
                  }}
                  className="font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-colors"
                >
                  Accueil
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => {
                    e.preventDefault();
                    goAnchor('services');
                  }}
                  className="font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-colors"
                >
                  Nos services
                </a>
              </li>
              <li>
                <a
                  href="/#vehicules"
                  onClick={(e) => {
                    e.preventDefault();
                    goAnchor('vehicules');
                  }}
                  className="font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-colors"
                >
                  Nos véhicules
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    goAnchor('faq');
                  }}
                  className="font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-colors"
                >
                  Questions fréquentes
                </a>
              </li>
              <li>
                <a
                  href="/devis"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/devis');
                  }}
                  className="font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-colors"
                >
                  Demander un devis
                </a>
              </li>
              <li>
                <a
                  href="/suivi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/suivi');
                  }}
                  className="font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-colors"
                >
                  Suivre mon transport
                </a>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Coordonnées & WhatsApp */}
          <div className="flex flex-col gap-4">
            <h3 className="font-title text-lg font-semibold text-brand-white">
              Coordonnées
            </h3>
            <div className="flex flex-col gap-2.5 text-light-on-primary-container">
              <a
                href={BRAND_CONTACT.phoneHref}
                className="flex items-center gap-2.5 hover:text-brand-gold transition-colors"
              >
                <Phone className="w-4 h-4 text-brand-gold shrink-0" aria-hidden="true" />
                <span className="font-body text-sm tabular-nums">
                  {BRAND_CONTACT.phoneFull}
                </span>
              </a>
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="flex items-center gap-2.5 hover:text-brand-gold transition-colors"
              >
                <Mail className="w-4 h-4 text-brand-gold shrink-0" aria-hidden="true" />
                <span className="font-body text-sm">{BRAND_CONTACT.email}</span>
              </a>
              <a
                href={BRAND_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-brand-gold text-on-brand-gold font-label text-xs font-semibold w-fit transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Contacter sur WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Colonne 4 : Zone d'intervention */}
          <div className="flex flex-col gap-4">
            <h3 className="font-title text-lg font-semibold text-brand-white">
              Zone d&apos;intervention
            </h3>
            <p className="font-body text-sm text-light-on-primary-container text-pretty leading-relaxed">
              Interventions à Dakar (Pikine, Guédiawaye, Rufisque) et partout au Sénégal : Thiès,
              Mbour, Touba, Saint-Louis, Kaolack, Tambacounda, Ziguinchor et toutes les 14 régions.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-brand-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-light-on-primary-container">
          <span className="font-body text-sm">
            © AL MOUHID TRANSPORT — Tous droits réservés.
          </span>
          <span className="font-body text-sm">
            Transport de marchandises, déménagement et livraison au Sénégal
          </span>
        </div>
      </div>
    </footer>
  );
}
