import { ArrowLeft, Search, Truck } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <section className="flex-1 bg-light-surface-container-low py-16 lg:py-24 flex items-center">
      <div className="max-w-[1280px] mx-auto px-6 w-full">
        <div className="max-w-2xl mx-auto rounded-lg bg-light-surface border border-light-outline-variant p-8 sm:p-10 shadow-sm flex flex-col gap-6">
          <div className="w-12 h-1 bg-brand-gold" aria-hidden="true" />
          <div className="flex flex-col gap-2">
            <span className="font-label text-xs font-semibold uppercase tracking-widest text-light-secondary">
              Erreur 404
            </span>
            <h1 className="font-headline text-3xl text-light-on-surface">
              Page introuvable
            </h1>
            <p className="font-body text-base text-light-on-surface-variant text-pretty">
              L&apos;adresse demandée n&apos;existe pas ou a été déplacée. Vous pouvez revenir à
              l&apos;accueil, demander un devis ou suivre votre transport au Sénégal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/devis')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span>Demander un devis</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/suivi')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-light-secondary" aria-hidden="true" />
              <span>Suivre mon transport</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
