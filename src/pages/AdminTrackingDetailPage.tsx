import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  Save,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { TransportStatusBadge } from '../components/StatusBadge';
import {
  fetchAdminTransportByRef,
  updateAdminTransportStep,
} from '../services/transportService';
import type { AdminTransportRecord } from '../types/transport';

interface AdminTrackingDetailPageProps {
  reference: string;
  onNavigate: (path: string) => void;
}

const TIMELINE_ITEMS = [
  {
    step: 1 as const,
    title: 'Transport confirmé',
    desc: 'Votre demande est validée et le véhicule est réservé.',
  },
  {
    step: 2 as const,
    title: 'Chargement effectué',
    desc: 'Vos biens ont été pris en charge au point de départ.',
  },
  {
    step: 3 as const,
    title: 'En cours de transport',
    desc: 'Votre chargement est actuellement en route vers la destination.',
  },
  {
    step: 4 as const,
    title: 'Livraison effectuée',
    desc: 'Le transport est arrivé et la remise des biens est confirmée.',
  },
];

export function AdminTrackingDetailPage({
  reference,
  onNavigate,
}: AdminTrackingDetailPageProps) {
  const [transport, setTransport] = useState<AdminTransportRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStep, setSelectedStep] = useState<0 | 1 | 2 | 3 | 4>(1);
  const [stepNote, setStepNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [showWaPreview, setShowWaPreview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchAdminTransportByRef(reference)
      .then((found) => {
        if (!mounted) return;
        setTransport(found);
        if (found) {
          setSelectedStep(found.step);
          setStepNote(found.lastNote || '');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [reference]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSave = async () => {
    if (!transport) return;
    setSaving(true);
    try {
      const updated = await updateAdminTransportStep(transport, selectedStep, stepNote);
      setTransport(updated);
      showToast(`Modification enregistrée — Statut : ${updated.status}`);
    } finally {
      setSaving(false);
    }
  };

  const waDigits = (transport?.phone || '221771110168').replace(/\D/g, '');
  const publicUrl = transport
    ? `${window.location.origin}/suivi?reference=${transport.reference}`
    : '';
  const waNotificationText = transport
    ? `Bonjour ${transport.clientName}, mise à jour de votre transport AL MOUHID TRANSPORT (${transport.reference}) : statut actuel « ${transport.status} ». Consultez votre suivi : ${publicUrl}`
    : '';

  return (
    <AdminLayout
      activeSection="suivi"
      topbarOverline="Fiche détaillée du suivi transport"
      topbarTitle={transport?.reference || reference}
      onNavigate={onNavigate}
      topbarActions={
        <div className="flex items-center gap-2.5">
          {transport && <TransportStatusBadge status={transport.status} />}
          <button
            type="button"
            onClick={() => onNavigate('/kallahmou/suivi')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Gestion du suivi</span>
          </button>
        </div>
      }
    >
      {loading ? (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-10 text-center font-body text-sm text-light-on-surface-variant">
          Chargement du suivi {reference}…
        </div>
      ) : !transport ? (
        <div className="rounded-lg bg-light-surface border border-light-error/40 p-8 flex flex-col items-start gap-4">
          <h2 className="font-headline text-xl text-light-on-surface">
            Suivi transport introuvable
          </h2>
          <p className="font-body text-sm text-light-on-surface-variant">
            La référence <span className="font-semibold tabular-nums">{reference}</span> n&apos;a
            pas été trouvée.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/kallahmou/suivi')}
            className="px-4 py-2 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold cursor-pointer"
          >
            Retour à la gestion du suivi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* COLONNE GAUCHE (2/3) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Informations du transport */}
            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
                <h2 className="font-title font-semibold text-lg text-light-on-surface">
                  Informations du transport
                </h2>
                <span className="font-body text-sm text-light-on-surface-variant tabular-nums">
                  Dernière mise à jour : {transport.updatedAtLabel || 'Récemment'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">Client</span>
                  <span className="font-title font-semibold text-base text-light-on-surface">
                    {transport.clientName}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Téléphone (WhatsApp)
                  </span>
                  <span className="font-title font-semibold text-base text-light-on-surface tabular-nums">
                    {transport.phone || '—'}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Lieu de départ
                  </span>
                  <span className="font-body text-base text-light-on-surface">
                    {transport.departure}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Destination
                  </span>
                  <span className="font-body text-base text-light-on-surface">
                    {transport.destination}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Date &amp; créneau prévus
                  </span>
                  <span className="font-body text-base text-light-on-surface tabular-nums">
                    {transport.date}
                    {transport.timeSlot ? ` • ${transport.timeSlot}` : ''}
                  </span>
                </div>
                <div className="p-4 rounded bg-light-surface-container-low flex flex-col gap-1">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Type de chargement &amp; véhicule
                  </span>
                  <span className="font-body text-base text-light-on-surface">
                    {transport.cargo}
                    {transport.vehicle ? ` (${transport.vehicle})` : ''}
                  </span>
                </div>
              </div>
            </section>

            {/* Timeline interactive des 4 étapes */}
            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-title font-semibold text-lg text-light-on-surface">
                    Progression du transport
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Les 4 étapes visibles en temps réel sur l&apos;espace client.
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded bg-light-surface-container text-light-on-surface font-label text-xs font-semibold tabular-nums">
                  {transport.step === 0 ? 'Annulé' : `Étape ${transport.step} / 4`}
                </span>
              </div>

              <ol className="flex flex-col gap-3" aria-label="Étapes du transport">
                {TIMELINE_ITEMS.map((item) => {
                  const isDone = transport.step > item.step;
                  const isCurrent = transport.step === item.step;
                  const timeStr =
                    transport.stepTimes?.[String(item.step) as '1' | '2' | '3' | '4'];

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
                          <span className="font-label text-xs font-medium text-light-secondary tabular-nums">
                            {timeStr || 'En attente'}
                          </span>
                        </div>
                        <p className="font-body text-sm text-light-on-surface-variant">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {transport.step === 0 && (
                <div className="p-4 rounded-md bg-light-error/10 border border-light-error/30 flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-light-error shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-sm font-semibold text-light-error">
                      Transport annulé
                    </span>
                    <span className="font-body text-sm text-light-on-surface">
                      Ce transport a été marqué comme annulé. Le client voit cet état sur la page
                      de suivi.
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* COLONNE DROITE (1/3) : MISE À JOUR & COMMUNICATION */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-4 shadow-sm">
              <h2 className="font-title font-semibold text-base text-light-on-surface">
                Mettre à jour le statut
              </h2>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="status-step-select"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Étape actuelle du transport
                </label>
                <select
                  id="status-step-select"
                  value={selectedStep}
                  onChange={(e) =>
                    setSelectedStep(Number(e.target.value) as 0 | 1 | 2 | 3 | 4)
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-sm text-light-on-surface focus:border-brand-gold"
                >
                  <option value={1}>1. Transport confirmé</option>
                  <option value={2}>2. Chargement effectué</option>
                  <option value={3}>3. En cours de transport</option>
                  <option value={4}>4. Livraison effectuée</option>
                  <option value={0}>Annulé — Transport annulé</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="status-note-input"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Note d&apos;étape (optionnelle)
                </label>
                <textarea
                  id="status-note-input"
                  rows={3}
                  value={stepNote}
                  onChange={(e) => setStepNote(e.target.value)}
                  placeholder="Ex. : Véhicule au péage de Thiès, arrivée estimée à 15h00."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-sm text-light-on-surface focus:border-brand-gold"
                />
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{saving ? 'Enregistrement…' : 'Enregistrer la modification'}</span>
              </button>
            </section>

            {/* Carte Communication client */}
            <section className="rounded-lg bg-brand-navy text-brand-white p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-xs text-brand-gold uppercase tracking-wider">
                  Communication client
                </span>
                <h2 className="font-title font-semibold text-base text-brand-white">
                  Notifier par WhatsApp
                </h2>
              </div>

              <p className="font-body text-sm text-brand-white/80">
                Envoyez au client la mise à jour de son suivi ou ouvrez directement sa fiche
                publique.
              </p>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowWaPreview((prev) => !prev)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-whatsapp text-on-whatsapp font-label text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Préparer le message WhatsApp</span>
                </button>

                <a
                  href={`https://wa.me/${waDigits}?text=${encodeURIComponent(waNotificationText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-brand-white/25 text-brand-white font-label text-sm font-semibold hover:bg-brand-white/10 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-brand-gold" aria-hidden="true" />
                  <span>Ouvrir WhatsApp du client</span>
                </a>
              </div>

              {showWaPreview && (
                <div className="p-3.5 rounded bg-brand-white/10 border border-brand-white/15 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-brand-gold">
                    Aperçu du message :
                  </span>
                  <p className="font-body text-xs text-brand-white/95">{waNotificationText}</p>
                </div>
              )}

              <div className="pt-3 border-t border-brand-white/15 flex flex-col gap-2">
                <span className="font-label text-xs text-brand-white/70 uppercase tracking-wider">
                  Page de suivi client
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`/suivi?reference=${encodeURIComponent(transport.reference)}`)
                  }
                  className="inline-flex items-center justify-between gap-2 px-3 py-2 rounded bg-brand-white/10 hover:bg-brand-white/15 font-label text-sm font-semibold text-brand-white transition-colors cursor-pointer"
                >
                  <span>Ouvrir le suivi public</span>
                  <ArrowRight className="w-4 h-4 text-brand-gold" aria-hidden="true" />
                </button>
              </div>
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
