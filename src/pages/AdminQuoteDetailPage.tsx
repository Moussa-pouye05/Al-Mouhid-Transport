import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Send,
  Video,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { QuoteStatusBadge } from '../components/StatusBadge';
import { FLEET_VEHICLES } from '../data/catalog';
import {
  acceptQuoteAndCreateTransport,
  fetchAdminQuoteById,
  fetchAdminQuoteVideo,
  formatFrenchDate,
  updateAdminQuoteStatus,
  type QuoteVideoMedia,
} from '../services/transportService';
import type { QuoteRequest, QuoteStatus } from '../types/transport';

interface AdminQuoteDetailPageProps {
  quoteId: string;
  onNavigate: (path: string) => void;
}

export function AdminQuoteDetailPage({ quoteId, onNavigate }: AdminQuoteDetailPageProps) {
  const [quote, setQuote] = useState<QuoteRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState('Fourgon utilitaire de 5 mètres');
  const [busy, setBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [videoMedia, setVideoMedia] = useState<QuoteVideoMedia | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchAdminQuoteById(quoteId)
      .then((found) => {
        if (!mounted) return;
        setQuote(found);
        if (found?.vehicleCategory) {
          setSelectedVehicle(found.vehicleCategory);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [quoteId]);

  useEffect(() => {
    let active = true;
    let currentBlobUrl: string | null = null;

    setVideoMedia(null);
    setVideoError(null);

    if (!quote || (!quote.videoFileName && !quote.hasPhoto)) {
      setVideoLoading(false);
      return;
    }

    setVideoLoading(true);
    fetchAdminQuoteVideo(quote.id)
      .then((media) => {
        if (!active) {
          if (media?.blobUrl) URL.revokeObjectURL(media.blobUrl);
          return;
        }
        currentBlobUrl = media?.blobUrl ?? null;
        setVideoMedia(media);
      })
      .catch(() => {
        if (active) {
          setVideoError('Impossible de charger la vidéo pour le moment.');
        }
      })
      .finally(() => {
        if (active) setVideoLoading(false);
      });

    return () => {
      active = false;
      if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl);
      }
    };
  }, [quote?.id, quote?.videoFileName, quote?.hasPhoto]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSetStatus = async (status: QuoteStatus) => {
    if (!quote) return;
    setBusy(true);
    try {
      await updateAdminQuoteStatus(quote.id, status, selectedVehicle);
      setQuote({
        ...quote,
        status,
        vehicleCategory: selectedVehicle,
        trackingRef: status === 'Annulé' ? '' : quote.trackingRef,
      });
      showToast(`Statut du devis mis à jour : ${status}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAccept = async () => {
    if (!quote) return;
    setBusy(true);
    try {
      const trackingRef = await acceptQuoteAndCreateTransport(quote, selectedVehicle);
      setQuote({
        ...quote,
        status: 'Accepté',
        vehicleCategory: selectedVehicle,
        trackingRef,
      });
      showToast(`Devis accepté — Suivi ${trackingRef} créé !`);
    } finally {
      setBusy(false);
    }
  };

  const fullPhone = quote
    ? quote.phone.startsWith('+')
      ? quote.phone
      : `${quote.countryCode} ${quote.phone}`
    : '';
  const waDigits = fullPhone.replace(/\D/g, '');
  const trackingUrl = quote?.trackingRef
    ? `${window.location.origin}/suivi?reference=${quote.trackingRef}`
    : '';
  const whatsappMessage = quote?.trackingRef
    ? `Bonjour ${quote.clientName}, votre transport AL MOUHID TRANSPORT (${quote.departure.split(' (')[0]} → ${quote.destinations.join(' → ')}) est confirmé. Votre numéro de suivi : ${quote.trackingRef}. Suivez votre trajet ici : ${trackingUrl}`
    : '';

  return (
    <AdminLayout
      activeSection="devis"
      topbarOverline="Détail d'une demande de devis"
      topbarTitle={quote?.reference || quoteId}
      onNavigate={onNavigate}
      topbarActions={
        <div className="flex items-center gap-2.5">
          {quote && <QuoteStatusBadge status={quote.status} />}
          <button
            type="button"
            onClick={() => onNavigate('/kallahmou/devis')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Demandes de devis</span>
          </button>
        </div>
      }
    >
      {loading ? (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-10 text-center font-body text-sm text-light-on-surface-variant">
          Chargement du devis {quoteId}…
        </div>
      ) : !quote ? (
        <div className="rounded-lg bg-light-surface border border-light-error/40 p-8 flex flex-col items-start gap-4">
          <h2 className="font-headline text-xl text-light-on-surface">
            Demande de devis introuvable
          </h2>
          <p className="font-body text-sm text-light-on-surface-variant">
            La référence <span className="font-semibold tabular-nums">{quoteId}</span> n&apos;existe
            pas dans la base de données.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/kallahmou/devis')}
            className="px-4 py-2 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold cursor-pointer"
          >
            Retour aux demandes de devis
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* COLONNE GAUCHE (2/3) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Informations client & trajet */}
            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-5 shadow-sm">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
                <h2 className="font-title font-semibold text-lg text-light-on-surface">
                  Informations du transport demandé
                </h2>
                {quote.createdAtLabel && (
                  <span className="font-body text-sm text-light-on-surface-variant tabular-nums">
                    Reçue le {quote.createdAtLabel}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">Client</span>
                  <span className="font-title font-semibold text-base text-light-on-surface">
                    {quote.clientName}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Téléphone (WhatsApp)
                  </span>
                  <span className="font-title font-semibold text-base text-light-on-surface tabular-nums">
                    {fullPhone}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Lieu de départ
                  </span>
                  <span className="font-body text-base text-light-on-surface">
                    {quote.departure}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Destination(s)
                  </span>
                  <span className="font-body text-base text-light-on-surface">
                    {quote.destinations.join(' → ')}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Type de chargement
                  </span>
                  <span className="font-body text-base text-light-on-surface">
                    {quote.cargoType}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Date &amp; créneau souhaités
                  </span>
                  <span className="font-body text-base text-light-on-surface tabular-nums">
                    {formatFrenchDate(quote.preferredDate)} • {quote.timeSlot}
                  </span>
                </div>
              </div>
            </section>

            {/* Informations complémentaires & pièces jointes */}
            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-4 shadow-sm">
              <h2 className="font-title font-semibold text-base text-light-on-surface">
                Informations complémentaires &amp; médias
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded border border-light-outline-variant/60 flex items-center gap-3">
                  <span className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-sm font-semibold text-light-on-surface">
                      Véhicule demandé
                    </span>
                    <span className="font-body text-sm text-light-on-surface-variant truncate">
                      {quote.vehicleCategory || 'À déterminer'}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded border border-light-outline-variant/60 flex items-center gap-3">
                  <span className="w-10 h-10 rounded bg-light-surface-container text-light-primary inline-flex items-center justify-center shrink-0">
                    <Video className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-sm font-semibold text-light-on-surface">
                      Vidéo du chargement
                    </span>
                    <span className="font-body text-sm text-light-on-surface-variant truncate">
                      {quote.videoFileName || 'Aucune vidéo jointe'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Lecteur vidéo intégré pour l'administrateur */}
              {(quote.videoFileName || quote.hasPhoto) && (
                <div className="rounded-lg overflow-hidden border border-brand-gold/50 bg-light-surface-container-low">
                  {videoLoading ? (
                    <div className="p-6 flex items-center justify-center gap-2.5 text-sm text-light-on-surface-variant">
                      <Loader2 className="w-4 h-4 animate-spin text-light-secondary" aria-hidden="true" />
                      <span className="font-label font-medium">
                        Chargement de la vidéo du client…
                      </span>
                    </div>
                  ) : videoError ? (
                    <div className="p-4 text-sm text-light-error bg-light-error/5">
                      {videoError}
                    </div>
                  ) : videoMedia ? (
                    <>
                      <div className="bg-black w-full">
                        <video
                          src={videoMedia.blobUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full max-h-[420px] object-contain"
                        />
                      </div>
                      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 bg-light-surface border-t border-light-outline-variant/60">
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-sm font-semibold text-light-on-surface truncate">
                            {quote.videoFileName || `video-${quote.reference}`}
                          </span>
                          <span className="font-body text-xs text-light-on-surface-variant tabular-nums">
                            {videoMedia.sizeBytes >= 1024 * 1024
                              ? `${(videoMedia.sizeBytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
                              : `${Math.max(1, Math.round(videoMedia.sizeBytes / 1024))} Ko`}
                          </span>
                        </div>
                        <a
                          href={videoMedia.blobUrl}
                          download={quote.videoFileName || `video-${quote.reference}.webm`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold hover:bg-light-primary-container transition-colors shrink-0"
                        >
                          <Download className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
                          <span>Télécharger la vidéo</span>
                        </a>
                      </div>
                    </>
                  ) : (
                    <div className="p-4 text-xs sm:text-sm text-light-on-surface-variant">
                      Aucun fichier vidéo n&apos;est stocké pour cette ancienne demande (seul le nom
                      du fichier avait été enregistré auparavant). Toutes les nouvelles vidéos
                      filmées ou importées s&apos;afficheront et se liront directement ici.
                    </div>
                  )}
                </div>
              )}

              {quote.coordinates && (
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/60 flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                  <span className="font-label font-semibold text-light-on-surface">
                    Coordonnées GPS départ :
                  </span>
                  <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                    {quote.coordinates}
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                  Précisions du client
                </span>
                <p className="font-body text-base text-light-on-surface p-4 rounded bg-light-surface-container-low border border-light-outline-variant/60">
                  {quote.notes || 'Aucune précision supplémentaire fournie.'}
                </p>
              </div>
            </section>

            {/* Zone confirmation & message WhatsApp */}
            {quote.status === 'Accepté' && quote.trackingRef && (
              <section className="rounded-lg bg-brand-navy text-brand-white p-6 flex flex-col gap-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs text-brand-gold uppercase tracking-wider">
                      Devis accepté — Suivi généré pour WhatsApp
                    </span>
                    <h2 className="font-headline text-2xl text-brand-white tabular-nums">
                      {quote.trackingRef}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/suivi?reference=${encodeURIComponent(quote.trackingRef)}`)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-brand-white/25 text-brand-white font-label text-sm font-semibold hover:bg-brand-white/10 whitespace-nowrap cursor-pointer"
                    >
                      <span>Lien suivi client</span>
                      <ExternalLink className="w-4 h-4 text-brand-gold" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          `/kallahmou/suivi/detail?reference=${encodeURIComponent(quote.trackingRef)}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <span>Ouvrir le suivi</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded bg-brand-white/10 border border-brand-white/15 flex flex-col gap-2">
                  <span className="font-label text-xs font-semibold text-brand-gold">
                    Message WhatsApp à transmettre au client :
                  </span>
                  <p className="font-body text-sm text-brand-white/95">{whatsappMessage}</p>
                  <a
                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(whatsappMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit mt-1 inline-flex items-center gap-2 px-4 py-2 rounded bg-whatsapp text-on-whatsapp font-label text-xs font-semibold hover:opacity-95"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Envoyer ce message sur WhatsApp</span>
                  </a>
                </div>
              </section>
            )}
          </div>

          {/* COLONNE DROITE (1/3) : DÉCISION & TARIFICATION */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-4 shadow-sm">
              <h2 className="font-title font-semibold text-base text-light-on-surface">
                Décision &amp; affectation véhicule
              </h2>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="detail-vehicle-select"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Véhicule prévu
                </label>
                <select
                  id="detail-vehicle-select"
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-sm text-light-on-surface focus:border-brand-gold"
                >
                  {FLEET_VEHICLES.map((v) => (
                    <option key={v.id} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant/60">
                <button
                  type="button"
                  disabled={busy || quote.status === 'Accepté'}
                  onClick={handleAccept}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {quote.status === 'Accepté'
                      ? 'Devis déjà accepté'
                      : 'Accepter et envoyer le suivi'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSetStatus('Devis envoyé')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                  <span>Marquer « Devis envoyé »</span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSetStatus('Annulé')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-error/30 text-light-error font-label text-sm font-semibold hover:bg-light-error/5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Annuler le devis</span>
                </button>
              </div>
            </section>

            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-3 shadow-sm">
              <h2 className="font-title font-semibold text-base text-light-on-surface">
                Contact client
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                Échangez directement avec le client avant de valider le transport.
              </p>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-whatsapp text-on-whatsapp font-label text-sm font-semibold hover:opacity-95 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Contacter sur WhatsApp</span>
              </a>
            </section>
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-lg bg-brand-navy text-brand-white border border-brand-gold/40 shadow-lg font-label text-sm font-semibold"
          role="status"
          aria-live="polite"
        >
          {toastMsg}
        </div>
      )}
    </AdminLayout>
  );
}
