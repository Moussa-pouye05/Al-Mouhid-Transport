import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headphones,
  Link2,
  MessageCircle,
  Package,
  Phone,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { BRAND_CONTACT } from '../data/catalog';
import { TransportStatusBadge } from '../components/StatusBadge';
import { lookupPublicTransport } from '../services/transportService';
import type { TransportPublic } from '../types/transport';

interface TrackingPageProps {
  initialReference?: string;
  onNavigate: (path: string) => void;
}

const TIMELINE_STEPS = [
  {
    step: 1 as const,
    title: 'Transport confirmé',
    description: 'Votre demande est validée et le véhicule est réservé.',
  },
  {
    step: 2 as const,
    title: 'Chargement effectué',
    description: 'Vos biens ont été pris en charge au point de départ.',
  },
  {
    step: 3 as const,
    title: 'En cours de transport',
    description: 'Votre chargement est actuellement en route vers la destination.',
  },
  {
    step: 4 as const,
    title: 'Livraison effectuée',
    description: 'Le transport est arrivé et la remise des biens est confirmée.',
  },
];

export function TrackingPage({ initialReference = '', onNavigate }: TrackingPageProps) {
  const [inputRef, setInputRef] = useState(initialReference.toUpperCase());
  const [prefilledNotice, setPrefilledNotice] = useState(Boolean(initialReference));
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(Boolean(initialReference));
  const [result, setResult] = useState<TransportPublic | null>(null);
  const [notFoundRef, setNotFoundRef] = useState<string | null>(null);

  const executeLookup = async (rawRef: string, updateUrl = true) => {
    const clean = rawRef.trim().toUpperCase();
    setInputRef(clean);
    if (!clean) {
      setHasSearched(false);
      setResult(null);
      setNotFoundRef(null);
      if (updateUrl) onNavigate('/suivi');
      return;
    }

    setLoading(true);
    setHasSearched(true);
    setNotFoundRef(null);

    if (updateUrl) {
      onNavigate(`/suivi?reference=${encodeURIComponent(clean)}`);
    }

    try {
      const found = await lookupPublicTransport(clean);
      if (found) {
        setResult(found);
        setNotFoundRef(null);
      } else {
        setResult(null);
        setNotFoundRef(clean);
      }
    } catch {
      setResult(null);
      setNotFoundRef(clean);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const clean = initialReference.trim().toUpperCase();
    setInputRef(clean);
    setPrefilledNotice(Boolean(clean));
    if (clean) {
      executeLookup(clean, false);
    } else {
      setHasSearched(false);
      setResult(null);
      setNotFoundRef(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialReference]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPrefilledNotice(false);
    executeLookup(inputRef, true);
  };

  const simulateDirectAccess = () => {
    setPrefilledNotice(false);
    executeLookup('', true);
  };

  const simulateWhatsappLink = (ref: string) => {
    setInputRef(ref);
    setPrefilledNotice(true);
    executeLookup(ref, true);
  };

  return (
    <div className="flex-1 bg-light-surface-container-low flex flex-col">
      {/* SECTION 2 : EN-TÊTE ET RECHERCHE DE SUIVI */}
      <section className="w-full bg-brand-navy py-12 lg:py-16 border-b border-brand-white/10">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-6">
          <div className="max-w-3xl flex flex-col gap-4">
            <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-sm">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="inline-flex items-center gap-1.5 text-light-on-primary-container hover:text-brand-gold transition-colors font-label font-semibold"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Accueil</span>
              </a>
              <span className="text-brand-white/40" aria-hidden="true">
                /
              </span>
              <span className="font-label font-medium text-brand-gold">
                Suivre mon transport
              </span>
            </nav>
            <div className="w-12 h-1 bg-brand-gold" aria-hidden="true" />
            <h1 className="font-headline text-3xl lg:text-4xl text-brand-white text-balance">
              Suivre votre transport au Sénégal en toute simplicité.
            </h1>
            <p className="font-body text-lg text-light-on-primary-container text-pretty">
              Renseignez votre numéro de suivi AL MOUHID TRANSPORT pour consulter l&apos;avancement
              de votre déménagement, transport de bagages ou livraison de marchandises.
            </p>
            <a
              href="/devis"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/devis');
              }}
              className="font-label text-sm font-semibold text-brand-gold hover:underline w-fit"
            >
              Besoin d&apos;organiser un nouveau transport ? Demander un devis →
            </a>
          </div>

          {/* Barre de recherche de référence */}
          <form onSubmit={handleSubmit} className="max-w-3xl flex flex-col gap-2">
            <label
              htmlFor="tracking-ref-input"
              className="font-label text-sm font-semibold text-brand-white"
            >
              Numéro de suivi
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Truck
                  className="w-4 h-4 text-light-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="tracking-ref-input"
                  type="text"
                  value={inputRef}
                  onChange={(e) => setInputRef(e.target.value)}
                  placeholder="Exemple : AMT-2026-00125"
                  className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-[15px] font-semibold py-3 pl-10 pr-3.5 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold tabular-nums uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded bg-brand-gold text-on-brand-gold font-label text-[15px] font-semibold transition-transform hover:-translate-y-0.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{loading ? 'Recherche…' : 'Consulter mon suivi'}</span>
              </button>
            </div>
            {prefilledNotice && (
              <p className="font-body text-sm text-brand-gold flex items-center gap-1.5">
                <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Numéro prérempli depuis votre lien WhatsApp (modifiable) — cliquez sur «
                  Consulter mon suivi ».
                </span>
              </p>
            )}
          </form>

          {/* Barre de test démonstration */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-brand-white/10">
            <span className="font-body text-sm text-light-on-primary-container">
              Démonstration :
            </span>
            <button
              type="button"
              onClick={simulateDirectAccess}
              className="px-3 py-1.5 rounded-sm bg-brand-white/10 text-brand-white hover:bg-brand-white/20 font-label text-xs font-medium transition-colors cursor-pointer"
            >
              Accès direct (vide)
            </button>
            <button
              type="button"
              onClick={() => simulateWhatsappLink('AMT-2026-00125')}
              className="px-3 py-1.5 rounded-sm bg-brand-gold text-on-brand-gold font-label text-xs font-semibold tabular-nums transition-colors cursor-pointer"
            >
              Lien WhatsApp (?reference=AMT-2026-00125)
            </button>
            <button
              type="button"
              onClick={() => executeLookup('AMT-2026-00125', true)}
              className="px-3 py-1.5 rounded-sm bg-brand-white/10 text-brand-white hover:bg-brand-white/20 font-label text-xs font-medium tabular-nums transition-colors cursor-pointer"
            >
              Résultat : En cours
            </button>
            <button
              type="button"
              onClick={() => executeLookup('AMT-2026-00098', true)}
              className="px-3 py-1.5 rounded-sm bg-brand-white/10 text-brand-white hover:bg-brand-white/20 font-label text-xs font-medium tabular-nums transition-colors cursor-pointer"
            >
              Résultat : Livré
            </button>
            <button
              type="button"
              onClick={() => executeLookup('AMT-2026-00110', true)}
              className="px-3 py-1.5 rounded-sm bg-brand-white/10 text-brand-white hover:bg-brand-white/20 font-label text-xs font-medium tabular-nums transition-colors cursor-pointer"
            >
              Résultat : Annulé
            </button>
            <button
              type="button"
              onClick={() => executeLookup('AMT-00000', true)}
              className="px-3 py-1.5 rounded-sm bg-brand-white/10 text-brand-white hover:bg-brand-white/20 font-label text-xs font-medium tabular-nums transition-colors cursor-pointer"
            >
              Numéro introuvable
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 3 : RÉSULTAT DU SUIVI PAR ÉTAPES */}
      <section className="w-full py-10 lg:py-14">
        <div className="max-w-[1280px] mx-auto px-6">
          {/* État initial : Accès direct sans numéro */}
          {!hasSearched && !loading && (
            <div className="max-w-3xl mx-auto rounded-lg bg-light-surface border border-light-outline-variant p-6 sm:p-8 shadow-sm flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-md bg-light-surface-container-low border border-light-outline-variant text-brand-navy flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-2xl text-light-on-surface">
                    En attente de votre numéro de suivi
                  </h2>
                  <p className="font-body text-base text-light-on-surface-variant text-pretty">
                    Ce service est réservé aux transports confirmés par AL MOUHID TRANSPORT.
                    Saisissez la référence reçue par WhatsApp dans le champ ci-dessus puis cliquez
                    sur « Consulter mon suivi ».
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* État : Numéro introuvable */}
          {hasSearched && !loading && notFoundRef && (
            <div
              className="max-w-3xl mx-auto rounded-lg bg-light-surface border border-light-error/40 p-6 sm:p-8 shadow-sm flex flex-col gap-4"
              role="alert"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-md bg-light-error/10 text-light-error flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-2xl text-light-on-surface">
                    Numéro de suivi introuvable
                  </h2>
                  <p className="font-body text-base text-light-on-surface-variant text-pretty">
                    Aucun transport ne correspond au numéro{' '}
                    <span className="font-semibold tabular-nums">{notFoundRef}</span>. Vérifiez
                    votre référence et réessayez.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => simulateWhatsappLink('AMT-2026-00125')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  Tester avec AMT-2026-00125
                </button>
                <a
                  href={BRAND_CONTACT.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors"
                >
                  <Phone className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                  <span className="tabular-nums">{BRAND_CONTACT.phoneDisplay}</span>
                </a>
              </div>
            </div>
          )}

          {/* Résultat valide */}
          {hasSearched && !loading && result && (
            <div className="max-w-4xl mx-auto flex flex-col gap-6">
              <div className="rounded-lg bg-light-surface border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6 shadow-sm">
                {/* En-tête Statut */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-light-outline-variant/60">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                      Fiche de suivi transport
                    </span>
                    <h2 className="font-headline text-2xl text-light-on-surface">
                      {result.departure} → {result.destination}
                    </h2>
                  </div>
                  <TransportStatusBadge status={result.status} />
                </div>

                {/* 5 champs récapitulatifs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50 flex flex-col gap-0.5">
                    <span className="font-label text-xs text-light-on-surface-variant">
                      Numéro de suivi
                    </span>
                    <span className="font-title font-semibold text-base text-light-on-surface tabular-nums">
                      {result.reference}
                    </span>
                  </div>
                  <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50 flex flex-col gap-0.5">
                    <span className="font-label text-xs text-light-on-surface-variant">
                      Ville de départ
                    </span>
                    <span className="font-title font-semibold text-base text-light-on-surface">
                      {result.departure}
                    </span>
                  </div>
                  <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50 flex flex-col gap-0.5">
                    <span className="font-label text-xs text-light-on-surface-variant">
                      Ville de destination
                    </span>
                    <span className="font-title font-semibold text-base text-light-on-surface">
                      {result.destination}
                    </span>
                  </div>
                  <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50 flex flex-col gap-0.5">
                    <span className="font-label text-xs text-light-on-surface-variant">
                      Date prévue du transport
                    </span>
                    <span className="font-title font-semibold text-base text-light-on-surface tabular-nums">
                      {result.date}
                    </span>
                  </div>
                  <div className="sm:col-span-2 p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50 flex flex-col gap-0.5">
                    <span className="font-label text-xs text-light-on-surface-variant">
                      Statut actuel
                    </span>
                    <span
                      className={`font-title font-semibold text-base ${
                        result.step === 0 ? 'text-light-error' : 'text-light-secondary'
                      }`}
                    >
                      {result.status}
                      {result.lastNote ? ` — ${result.lastNote}` : ''}
                    </span>
                  </div>
                </div>

                {/* Message d'annulation */}
                {result.step === 0 && (
                  <div className="p-4 rounded-md bg-light-error/10 border border-light-error/30 flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-light-error shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex flex-col gap-1">
                      <p className="font-label text-sm font-semibold text-light-on-surface">
                        Transport annulé
                      </p>
                      <p className="font-body text-sm text-light-on-surface-variant text-pretty">
                        Ce transport a été annulé. Pour toute question ou pour reprogrammer un
                        enlèvement, contactez notre équipe au {BRAND_CONTACT.phoneDisplay}.
                      </p>
                    </div>
                  </div>
                )}

                {/* Chronologie visuelle des 4 étapes */}
                <div className="flex flex-col gap-4 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-title font-semibold text-lg text-light-on-surface">
                      Chronologie du transport
                    </h3>
                    {result.updatedAtLabel && (
                      <span className="font-body text-xs text-light-on-surface-variant tabular-nums">
                        Dernière mise à jour : {result.updatedAtLabel}
                      </span>
                    )}
                  </div>
                  <ol className="flex flex-col gap-3">
                    {TIMELINE_STEPS.map((item) => {
                      const isDone = result.step > item.step;
                      const isCurrent = result.step === item.step;
                      const timeStr = result.stepTimes?.[String(item.step) as '1' | '2' | '3' | '4'];

                      return (
                        <li
                          key={item.step}
                          className={`p-4 rounded-md border flex items-start gap-3.5 ${
                            isCurrent
                              ? 'bg-light-secondary-container/30 border-brand-gold'
                              : isDone
                              ? 'bg-light-surface border-light-outline-variant'
                              : 'bg-light-surface-container-low/60 border-light-outline-variant/50 opacity-75'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded flex items-center justify-center shrink-0 font-label text-sm font-semibold tabular-nums ${
                              isDone
                                ? 'bg-brand-navy text-brand-white'
                                : isCurrent
                                ? 'bg-brand-gold text-on-brand-gold'
                                : 'bg-light-surface-container text-light-on-surface-variant'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            ) : isCurrent ? (
                              <Clock className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              item.step
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-title font-semibold text-base text-light-on-surface">
                                {item.title}
                              </span>
                              {timeStr && (
                                <span className="font-label text-xs font-medium text-light-secondary tabular-nums">
                                  {timeStr}
                                </span>
                              )}
                            </div>
                            <p className="font-body text-sm text-light-on-surface-variant">
                              {item.description}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* Bandeau d'assistance client */}
              <div className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Headphones className="w-6 h-6 text-light-secondary shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-title font-semibold text-base text-light-on-surface">
                      Contacter le suivi client
                    </h3>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Une question sur votre transport ? Joignez notre équipe par téléphone ou
                      WhatsApp.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={BRAND_CONTACT.phoneHref}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                    <span className="tabular-nums">{BRAND_CONTACT.phoneDisplay}</span>
                  </a>
                  <a
                    href={`${BRAND_CONTACT.whatsappHref}?text=${encodeURIComponent(
                      `Bonjour AL MOUHID TRANSPORT, je souhaite des informations sur le transport ${result.reference}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold hover:bg-light-primary-container whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-brand-gold" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
