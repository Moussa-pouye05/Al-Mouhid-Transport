import {
  ArrowLeft,
  CheckCircle2,
  Headphones,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BRAND_CONTACT } from '../data/catalog';
import { formatFrenchDate } from '../services/transportService';
import type { QuoteRequest } from '../types/transport';

interface QuoteConfirmationPageProps {
  quote: QuoteRequest | null;
  onNavigate: (path: string) => void;
}

export function QuoteConfirmationPage({
  quote,
  onNavigate,
}: QuoteConfirmationPageProps) {
  let displayQuote = quote;
  if (!displayQuote) {
    try {
      const raw = sessionStorage.getItem('amt_last_quote_v1');
      if (raw) {
        displayQuote = JSON.parse(raw) as QuoteRequest;
      }
    } catch {
      // ignore storage failure
    }
  }

  const refCode = displayQuote?.reference || 'DEV-2026-0045';
  const phoneDisplay = displayQuote
    ? `${displayQuote.countryCode} ${displayQuote.phone}`
    : '+221 77 412 88 90';
  const cargoDisplay = displayQuote?.cargoType || 'Déménagement';
  const departureDisplay =
    displayQuote?.departure || 'Dakar (Parcelles Assainies Unité 10)';
  const destinationDisplay =
    displayQuote?.destinations?.join(' → ') || 'Thiès (Quartier Randoulène)';
  const dateDisplay = displayQuote?.preferredDate
    ? formatFrenchDate(displayQuote.preferredDate)
    : '15 décembre 2026';
  const slotDisplay = displayQuote?.timeSlot || 'Matin (08h - 12h)';

  return (
    <div className="flex-1 bg-light-surface-container-low flex flex-col">
      {/* SECTION 2 : EN-TÊTE DE PAGE */}
      <section className="w-full bg-brand-navy py-12 lg:py-16 border-b border-brand-white/10">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl mx-auto flex flex-col gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-1.5 text-light-on-primary-container hover:text-brand-gold transition-colors w-fit font-label text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </a>
            <div className="w-12 h-1 bg-brand-gold" aria-hidden="true" />
            <h1 className="font-headline text-3xl lg:text-4xl text-brand-white">
              Demande de devis enregistrée
            </h1>
            <p className="font-body text-lg text-light-on-primary-container text-pretty">
              Votre demande a bien été transmise à notre équipe. Vous recevrez votre proposition
              tarifaire rapidement par téléphone ou WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3 : CARTE DE CONFIRMATION */}
      <section className="w-full py-10 lg:py-14">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl mx-auto flex flex-col gap-6">
            <div
              className="rounded-lg bg-light-surface border border-light-outline-variant p-6 sm:p-8 shadow-sm flex flex-col gap-8"
              role="status"
              aria-live="polite"
            >
              {/* En-tête de confirmation + numéro de référence */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-light-outline-variant/60">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-md bg-light-surface-container-low border border-brand-gold flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-light-secondary" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-2xl text-light-on-surface">
                      Votre demande de devis a bien été envoyée
                    </h2>
                    <p className="font-body text-base text-light-on-surface-variant">
                      Merci pour votre confiance. Un conseiller AL MOUHID TRANSPORT étudie votre
                      trajet et vous recontacte au numéro indiqué.
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center px-3 py-1.5 rounded border border-brand-gold/40 bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold tabular-nums whitespace-nowrap self-start shrink-0">
                  Réf. {refCode}
                </span>
              </div>

              {/* Récapitulatif de la demande */}
              <div className="flex flex-col gap-2.5">
                <h3 className="font-title font-semibold text-lg text-light-on-surface">
                  Récapitulatif de votre demande
                </h3>
                <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                      Téléphone
                    </span>
                    <span className="font-label text-base font-semibold text-light-on-surface tabular-nums">
                      {phoneDisplay}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                      Type de chargement
                    </span>
                    <span className="font-label text-base font-semibold text-light-on-surface">
                      {cargoDisplay}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                      Lieu de départ
                    </span>
                    <span className="font-label text-base font-semibold text-light-on-surface">
                      {departureDisplay}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                      Destination(s)
                    </span>
                    <span className="font-label text-base font-semibold text-light-on-surface">
                      {destinationDisplay}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                      Date souhaitée
                    </span>
                    <span className="font-label text-base font-semibold text-light-on-surface tabular-nums">
                      {dateDisplay}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                      Créneau horaire
                    </span>
                    <span className="font-label text-base font-semibold text-light-on-surface">
                      {slotDisplay}
                    </span>
                  </div>
                  {displayQuote?.vehicleCategory && (
                    <div className="flex flex-col gap-0.5 sm:col-span-2">
                      <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                        Véhicule souhaité
                      </span>
                      <span className="font-label text-base font-semibold text-light-on-surface">
                        {displayQuote.vehicleCategory}
                      </span>
                    </div>
                  )}
                  {displayQuote?.notes && (
                    <div className="flex flex-col gap-0.5 sm:col-span-2">
                      <span className="font-label text-xs font-medium text-light-on-surface-variant uppercase tracking-wider">
                        Description
                      </span>
                      <span className="font-body text-sm text-light-on-surface">
                        {displayQuote.notes}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Prochaines étapes */}
              <div className="flex flex-col gap-4">
                <h3 className="font-title font-semibold text-lg text-light-on-surface">
                  Comment se passe la suite ?
                </h3>
                <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <li className="p-4 rounded-md border border-light-outline-variant/60 bg-light-surface-container-low/60 flex flex-col gap-1.5">
                    <span className="w-7 h-7 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold inline-flex items-center justify-center tabular-nums">
                      1
                    </span>
                    <span className="font-label text-sm font-semibold text-light-on-surface">
                      Étude de votre besoin
                    </span>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Nous vérifions la disponibilité du véhicule adapté à votre chargement.
                    </p>
                  </li>
                  <li className="p-4 rounded-md border border-light-outline-variant/60 bg-light-surface-container-low/60 flex flex-col gap-1.5">
                    <span className="w-7 h-7 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold inline-flex items-center justify-center tabular-nums">
                      2
                    </span>
                    <span className="font-label text-sm font-semibold text-light-on-surface">
                      Proposition tarifaire
                    </span>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Vous recevez notre offre claire par appel ou message WhatsApp.
                    </p>
                  </li>
                  <li className="p-4 rounded-md border border-brand-gold/60 bg-light-secondary-container/25 flex flex-col gap-1.5">
                    <span className="w-7 h-7 rounded bg-brand-gold text-on-brand-gold font-label text-xs font-semibold inline-flex items-center justify-center tabular-nums">
                      3
                    </span>
                    <span className="font-label text-sm font-semibold text-light-on-surface">
                      Suivi sur WhatsApp
                    </span>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Dès validation, votre numéro de suivi vous est envoyé automatiquement sur
                      WhatsApp.
                    </p>
                  </li>
                </ol>
              </div>

              {/* Actions principales */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-light-outline-variant/60">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('/devis')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-[15px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Faire une autre demande
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/')}
                    className="inline-flex items-center justify-center gap-2 px-3 py-3 rounded text-light-on-surface-variant font-label text-[15px] font-semibold hover:text-light-on-surface transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Retour à l&apos;accueil
                  </button>
                </div>
                <a
                  href={`${BRAND_CONTACT.whatsappHref}?text=${encodeURIComponent(
                    `Bonjour AL MOUHID TRANSPORT, je viens d'envoyer une demande de devis (${refCode}) pour un trajet ${departureDisplay} → ${destinationDisplay}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-brand-gold text-on-brand-gold font-label text-[15px] font-semibold transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Échanger sur WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Bandeau d'assistance directe */}
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Headphones className="w-6 h-6 text-light-secondary shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-title font-semibold text-base text-light-on-surface">
                    Besoin d&apos;une réponse immédiate ?
                  </h3>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Appelez-nous directement ou écrivez-nous sur WhatsApp.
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
                  href={BRAND_CONTACT.whatsappHref}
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
        </div>
      </section>
    </div>
  );
}
