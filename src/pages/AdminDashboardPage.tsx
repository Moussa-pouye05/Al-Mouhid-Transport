import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Database,
  ExternalLink,
  Eye,
  MessageCircle,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { QuoteStatusBadge, TransportStatusBadge } from '../components/StatusBadge';
import {
  checkSeedState,
  fetchAdminQuotes,
  fetchAdminTransports,
  formatFrenchDate,
  seedInitialDemoDataset,
  updateAdminTransportStep,
} from '../services/transportService';
import type { AdminTransportRecord, QuoteRequest } from '../types/transport';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [transports, setTransports] = useState<AdminTransportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSeeded, setIsSeeded] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [updatingRef, setUpdatingRef] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qList, tList, seededFlag] = await Promise.all([
        fetchAdminQuotes(),
        fetchAdminTransports(),
        checkSeedState(),
      ]);
      setQuotes(qList);
      setTransports(tList);
      setIsSeeded(seededFlag);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      await seedInitialDemoDataset();
      await loadData();
      showToast('Données de démonstration initialisées.');
    } finally {
      setSeeding(false);
    }
  };

  const handleQuickTransportStep = async (
    transport: AdminTransportRecord,
    nextStep: 1 | 3 | 4
  ) => {
    setUpdatingRef(transport.reference);
    try {
      const updated = await updateAdminTransportStep(transport, nextStep);
      setTransports((prev) =>
        prev.map((t) => (t.reference === updated.reference ? updated : t))
      );
      showToast(`Statut mis à jour pour ${updated.reference} : ${updated.status}`);
    } finally {
      setUpdatingRef(null);
    }
  };

  const totalQuotes = quotes.length;
  const unconfirmedQuotes = quotes.filter(
    (q) => q.status === 'À contacter' || q.status === 'Devis envoyé'
  ).length;
  const confirmedQuotes = quotes.filter((q) => q.status === 'Accepté').length;

  return (
    <AdminLayout
      activeSection="dashboard"
      topbarTitle="Tableau de bord"
      onNavigate={onNavigate}
      topbarActions={
        <button
          type="button"
          onClick={() => onNavigate('/suivi?reference=AMT-2026-00125')}
          className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap cursor-pointer"
        >
          <Eye className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
          <span>Aperçu page client</span>
        </button>
      }
    >
      {/* Seed banner if database is empty and unseeded */}
      {!loading && quotes.length === 0 && transports.length === 0 && !isSeeded && (
        <div className="rounded-lg bg-brand-navy text-brand-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex flex-col gap-1">
            <span className="font-label text-xs uppercase tracking-wider text-brand-gold">
              Base de données vierge
            </span>
            <h2 className="font-headline text-xl text-brand-white">
              Initialiser les données de démonstration
            </h2>
            <p className="font-body text-sm text-light-on-primary-container">
              Chargez 5 demandes de devis et 5 suivis de transport de démonstration dans Firestore.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedDemo}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Database className="w-4 h-4" aria-hidden="true" />
            <span>{seeding ? 'Initialisation…' : 'Initialiser les données'}</span>
          </button>
        </div>
      )}

      {/* 1. SYNTHÈSE EN 3 INDICATEURS CLÉS */}
      <section
        aria-label="Indicateurs clés des demandes de devis"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col justify-between gap-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-sm font-semibold text-light-on-surface-variant">
              Demandes de devis
            </span>
            <span className="font-label text-xs font-medium px-2.5 py-0.5 rounded bg-light-surface-container text-light-on-surface whitespace-nowrap">
              Total
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-4xl text-light-on-surface tabular-nums">
              {loading ? '—' : totalQuotes}
            </span>
            <span className="font-body text-sm text-light-on-surface-variant">
              Demandes reçues
            </span>
          </div>
        </div>

        <div className="rounded-lg bg-light-surface border border-brand-gold p-6 flex flex-col justify-between gap-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-sm font-semibold text-light-on-surface">
              Non confirmés
            </span>
            <span className="font-label text-xs font-semibold px-2.5 py-0.5 rounded bg-brand-gold text-on-brand-gold whitespace-nowrap">
              En attente
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-4xl text-light-secondary tabular-nums">
              {loading ? '—' : unconfirmedQuotes}
            </span>
            <span className="font-body text-sm text-light-on-surface-variant">
              À valider avec le client
            </span>
          </div>
        </div>

        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col justify-between gap-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-sm font-semibold text-light-on-surface">
              Confirmés
            </span>
            <span className="font-label text-xs font-semibold px-2.5 py-0.5 rounded bg-brand-navy text-brand-white whitespace-nowrap">
              Validés
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-4xl text-light-on-surface tabular-nums">
              {loading ? '—' : confirmedQuotes}
            </span>
            <span className="font-body text-sm text-light-on-surface-variant">
              Transports confirmés
            </span>
          </div>
        </div>
      </section>

      {/* 2. TABLEAU PRINCIPAL : DERNIÈRES DEMANDES DE DEVIS */}
      <section className="rounded-lg bg-light-surface border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-title font-semibold text-lg text-light-on-surface">
              Dernières demandes de devis
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              Vue d&apos;ensemble rapide : consultez une demande ou contactez le client sur
              WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/kallahmou/devis')}
            className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-secondary hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Voir toutes les demandes</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                <th className="py-3 px-4 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Référence
                </th>
                <th className="py-3 px-4 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Client
                </th>
                <th className="py-3 px-4 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Trajet
                </th>
                <th className="py-3 px-4 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Date souhaitée
                </th>
                <th className="py-3 px-4 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Statut
                </th>
                <th className="py-3 px-4 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-sm text-light-on-surface-variant">
                    Chargement des demandes…
                  </td>
                </tr>
              ) : quotes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-sm text-light-on-surface-variant">
                    Aucune demande de devis enregistrée pour le moment.
                  </td>
                </tr>
              ) : (
                quotes.slice(0, 5).map((q) => {
                  const fullPhone = q.phone.startsWith('+')
                    ? q.phone
                    : `${q.countryCode} ${q.phone}`;
                  const waDigits = fullPhone.replace(/\D/g, '');
                  return (
                    <tr
                      key={q.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors"
                    >
                      <td className="py-3 px-4 font-label text-sm font-semibold text-light-on-surface tabular-nums whitespace-nowrap">
                        {q.reference}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-body text-sm font-medium text-light-on-surface">
                            {q.clientName}
                          </span>
                          <span className="font-body text-xs text-light-on-surface-variant tabular-nums">
                            {fullPhone}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-body text-sm text-light-on-surface whitespace-nowrap">
                        {q.departure.split(' (')[0]} → {q.destinations.join(' → ')}
                      </td>
                      <td className="py-3 px-4 font-body text-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {formatFrenchDate(q.preferredDate) || q.preferredDate}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <QuoteStatusBadge status={q.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(`/kallahmou/devis/detail?id=${encodeURIComponent(q.id)}`)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs font-semibold hover:border-brand-gold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                            <span>Détails</span>
                          </button>
                          <a
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-whatsapp text-on-whatsapp font-label text-xs font-semibold hover:opacity-95"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. SUIVIS RÉCENTS (MISE À JOUR RAPIDE) */}
      <section className="rounded-lg bg-light-surface border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-title font-semibold text-lg text-light-on-surface">
              Suivis en cours &amp; récents
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              Mettez à jour l&apos;avancement d&apos;un transport confirmé en un clic.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/kallahmou/suivi')}
            className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-secondary hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Gestion du suivi</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-light-outline-variant/40">
          {loading ? (
            <div className="p-6 text-center text-sm text-light-on-surface-variant">
              Chargement des suivis…
            </div>
          ) : transports.length === 0 ? (
            <div className="p-6 text-center text-sm text-light-on-surface-variant">
              Aucun transport suivi pour le moment.
            </div>
          ) : (
            transports.slice(0, 5).map((t) => {
              const selectValue = t.step === 4 ? '4' : t.step >= 2 ? '3' : '1';
              return (
                <div
                  key={t.reference}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-light-surface-container-low/40"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                        {t.reference}
                      </span>
                      <TransportStatusBadge status={t.status} />
                    </div>
                    <span className="font-body text-sm text-light-on-surface-variant">
                      {t.clientName} · {t.departure} → {t.destination} · {t.date}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label htmlFor={`quick-step-${t.reference}`} className="sr-only">
                      Statut rapide pour {t.reference}
                    </label>
                    <select
                      id={`quick-step-${t.reference}`}
                      value={selectValue}
                      disabled={updatingRef === t.reference || t.step === 0}
                      onChange={(e) =>
                        handleQuickTransportStep(t, Number(e.target.value) as 1 | 3 | 4)
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 font-label text-xs font-semibold text-light-on-surface focus:border-brand-gold"
                    >
                      <option value="1">Planifié (Confirmé)</option>
                      <option value="3">En cours de transport</option>
                      <option value="4">Livré</option>
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          `/kallahmou/suivi/detail?reference=${encodeURIComponent(t.reference)}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs font-semibold hover:border-brand-gold cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                      <span>Voir le suivi</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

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
