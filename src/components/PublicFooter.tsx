import { useMemo } from 'react';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { BRAND_CONTACT } from '../data/catalog';
import { BrandLogo } from './BrandLogo';
import {
  createStaggerItemVariants,
  DEFAULT_VIEWPORT,
  PREMIUM_EASE,
  StaggerGroup,
  useIsCompactMotion,
} from './MotionPrimitives';

interface PublicFooterProps {
  onNavigate: (path: string) => void;
}

export function PublicFooter({ onNavigate }: PublicFooterProps) {
  const prefersReduced = useReducedMotion();
  const isCompact = useIsCompactMotion();
  const allowHoverMotion = !prefersReduced && !isCompact;

  const columnVariants = useMemo(
    () => createStaggerItemVariants(isCompact ? 10 : 16, isCompact ? 0.42 : 0.52),
    [isCompact]
  );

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
      <motion.div
        initial={prefersReduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={DEFAULT_VIEWPORT}
        transition={{ duration: 0.5, ease: PREMIUM_EASE }}
        className="max-w-[1280px] mx-auto px-6 flex flex-col gap-10"
      >
        <StaggerGroup
          stagger={0.11}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {/* Colonne 1 : Logo AMT & Slogan */}
          <motion.div variants={columnVariants} className="flex flex-col gap-4">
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
          </motion.div>

          {/* Colonne 2 : Navigation */}
          <motion.div variants={columnVariants} className="flex flex-col gap-4">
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
                  className="inline-block font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-all duration-200 hover:translate-x-1"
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
                  className="inline-block font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-all duration-200 hover:translate-x-1"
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
                  className="inline-block font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-all duration-200 hover:translate-x-1"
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
                  className="inline-block font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-all duration-200 hover:translate-x-1"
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
                  className="inline-block font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-all duration-200 hover:translate-x-1"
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
                  className="inline-block font-body text-sm text-light-on-primary-container hover:text-brand-gold transition-all duration-200 hover:translate-x-1"
                >
                  Suivre mon transport
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Colonne 3 : Coordonnées & WhatsApp */}
          <motion.div variants={columnVariants} className="flex flex-col gap-4">
            <h3 className="font-title text-lg font-semibold text-brand-white">
              Coordonnées
            </h3>
            <div className="flex flex-col gap-2.5 text-light-on-primary-container">
              <a
                href={BRAND_CONTACT.phoneHref}
                className="group flex items-center gap-2.5 hover:text-brand-gold transition-colors w-fit"
              >
                <Phone
                  className="w-4 h-4 text-brand-gold shrink-0 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span className="font-body text-sm tabular-nums">
                  {BRAND_CONTACT.phoneFull}
                </span>
              </a>
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="group flex items-center gap-2.5 hover:text-brand-gold transition-colors w-fit"
              >
                <Mail
                  className="w-4 h-4 text-brand-gold shrink-0 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span className="font-body text-sm">{BRAND_CONTACT.email}</span>
              </a>
              <motion.a
                href={BRAND_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={allowHoverMotion ? { y: -2 } : undefined}
                whileTap={!prefersReduced ? { scale: 0.98 } : undefined}
                transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-brand-gold text-on-brand-gold font-label text-xs font-semibold w-fit transition-colors hover:brightness-105"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Contacter sur WhatsApp</span>
              </motion.a>
            </div>
          </motion.div>

          {/* Colonne 4 : Zone d'intervention */}
          <motion.div variants={columnVariants} className="flex flex-col gap-4">
            <h3 className="font-title text-lg font-semibold text-brand-white">
              Zone d&apos;intervention
            </h3>
            <p className="font-body text-sm text-light-on-primary-container text-pretty leading-relaxed">
              Interventions à Dakar (Pikine, Guédiawaye, Rufisque) et partout au Sénégal : Thiès,
              Mbour, Touba, Saint-Louis, Kaolack, Tambacounda, Ziguinchor et toutes les 14 régions.
            </p>
          </motion.div>
        </StaggerGroup>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={DEFAULT_VIEWPORT}
          transition={{ duration: 0.45, delay: 0.2, ease: PREMIUM_EASE }}
          className="pt-6 border-t border-brand-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-light-on-primary-container"
        >
          <span className="font-body text-sm">
            © AL MOUHID TRANSPORT — Tous droits réservés.
          </span>
          <span className="font-body text-sm">
            Transport de marchandises, déménagement et livraison au Sénégal
          </span>
        </motion.div>
      </motion.div>
    </footer>
  );
}
