import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  PlusCircle,
  Save,
  Search,
  X,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { TransportStatusBadge } from '../components/StatusBadge';
import {
  createManualDemoTransport,
  fetchAdminTransports,
  updateAdminTransportStep,
} from '../services/transportService';
import type { AdminTransportRecord, TransportStatus } from '../types/transport';

interface AdminTrackingPageProps {
  onNavigate: (path: string) => void;
}

const STEP_LIST = [
  { step: 1 as const, label: 'Transport confirmé' },
  { step: 2 as const, label: 'Chargement effectué' },
  { step: 3 as const, label: 'En cours de transport' },
  { step: 4 as const, label: 'Livraison effectuée' },
];

export function AdminTrackingPage({ onNavigate }: AdminTrackingPageProps) {
  const [transports, setTransports] = useState<AdminTransportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TransportStatus>('ALL');
  const [modalTransport, setModalTransport] = useState<AdminTransportRecord | null>(null);
  const [modalStep, setModalStep] = useState<0 | 1 | 2 | 3 | 4>(1);
  const [saving, setSaving] = useState(false);
  const [creatingDemo, setCreatingDemo] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadTransports = async () => {
    setLoading(true);
    try {
      const list = await fetchAdminTransports();
      setTransports(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransports();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const openQuickModal = (t: AdminTransportRecord) => {
    setModalTransport(t);
    setModalStep(t.step);
  };

  const handleSaveModalStep = async () => {
    if (!modalTransport) return;
    setSaving(true);
    try {
      const updated = await updateAdminTransportStep(modalTransport, modalStep);
      setTransports((prev) =>
        prev.map((t) => (t.reference === updated.reference ? updated : t))
      );
      setModalTransport(updated);
      showToast(`Statut enregistré : ${updated.status}`);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateManualDemo = async () => {
    setCreatingDemo(true);
    try {
      const created = await createManualDemoTransport();
      setTransports((prev) => [created, ...prev]);
      showToast(`Nouveau transport confirmé : ${created.reference}`);
    } finally {
      setCreatingDemo(false);
    }
  };

  const filtered = transports.filter((t) => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      t.reference.toLowerCase().includes(term) ||
      t.clientName.toLowerCase().includes(term) ||
      t.departure.toLowerCase().includes(term) ||
      t.destination.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const kpiTotal = transports.length;
  const kpiConfirmed = transports.filter((t) => t.step === 1).length;
  const kpiLoaded = transports.filter((t) => t.step === 2).length;
  const kpiTransit = transports.filter((t) => t.step === 3).length;
  const kpiDelivered = transports.filter((t) => t.step === 4).length;

  return (
    <AdminLayout
      activeSection="suivi"
      topbarTitle="Gestion du suivi"
      onNavigate={onNavigate}
      topbarActions={
        <button
          type="button"
          disabled={creatingDemo}
          onClick={handleCreateManualDemo}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold hover:-translate-y-0.5 transition-transform whitespace-nowrap cursor-pointer disabled:opacity-60"
        >
          <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{creatingDemo ? 'Création…' : 'Nouveau transport'}</span>
        </button>
      }
    >
      {/* 5 Indicateurs KPI */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-semibold text-light-on-surface-variant">
            Tous les suivis
          </span>
          <span className="font-headline text-2xl text-light-on-surface tabular-nums">
            {loading ? '—' : kpiTotal}
          </span>
        </div>
        <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-semibold text-light-on-surface-variant">
            Transports confirmés
          </span>
          <span className="font-headline text-2xl text-brand-navy tabular-nums">
            {loading ? '—' : kpiConfirmed}
          </span>
        </div>
        <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-semibold text-light-on-surface-variant">
            Chargement effectué
          </span>
          <span className="font-headline text-2xl text-brand-navy tabular-nums">
            {loading ? '—' : kpiLoaded}
          </span>
        </div>
        <div className="p-4 rounded-lg bg-light-surface border border-brand-gold flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-semibold text-light-secondary">
            En cours de transport
          </span>
          <span className="font-headline text-2xl text-light-secondary tabular-nums">
            {loading ? '—' : kpiTransit}
          </span>
        </div>
        <div className="col-span-2 sm:col-span-1 p-4 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-semibold text-light-on-surface-variant">
            Livrés
          </span>
          <span className="font-headline text-2xl text-light-on-surface tabular-nums">
            {loading ? '—' : kpiDelivered}
          </span>
        </div>
      </section>

      {/* Barre de recherche et filtres */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par numéro de référence, nom du client ou destination..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-sm py-2.5 pl-10 pr-3.5 focus:border-brand-navy"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="admin-status-filter"
            className="font-label text-sm font-semibold text-light-on-surface-variant whitespace-nowrap"
          >
            Statut :
          </label>
          <select
            id="admin-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TransportStatus)}
            className="rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm py-2.5 px-3 focus:border-brand-navy"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="Transport confirmé">Transport confirmé</option>
            <option value="Chargement effectué">Chargement effectué</option>
            <option value="En cours de transport">En cours de transport</option>
            <option value="Livraison effectuée">Livraison effectuée</option>
            <option value="Transport annulé">Transport annulé</option>
          </select>
        </div>
      </div>

      {/* Tableau des suivis */}
      <section className="rounded-lg bg-light-surface border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title font-semibold text-lg text-light-on-surface">
            Tableau des suivis
          </h2>
          <span className="font-body text-sm text-light-on-surface-variant tabular-nums">
            {filtered.length} transport{filtered.length > 1 ? 's' : ''} affiché
            {filtered.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Numéro de suivi
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Nom du client
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Téléphone
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Départ
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Destination
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Date
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Statut actuel
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-sm text-light-on-surface-variant">
                    Chargement des suivis…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-sm text-light-on-surface-variant">
                    Aucun transport ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr
                    key={t.reference}
                    className="hover:bg-light-surface-container-low/60 transition-colors"
                  >
                    <td className="py-3 px-3 font-label text-sm font-semibold text-light-on-surface tabular-nums whitespace-nowrap">
                      {t.reference}
                    </td>
                    <td className="py-3 px-3 font-body text-sm text-light-on-surface whitespace-nowrap">
                      {t.clientName}
                    </td>
                    <td className="py-3 px-3 font-body text-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {t.phone || '—'}
                    </td>
                    <td className="py-3 px-3 font-body text-sm text-light-on-surface whitespace-nowrap">
                      {t.departure}
                    </td>
                    <td className="py-3 px-3 font-body text-sm text-light-on-surface whitespace-nowrap">
                      {t.destination}
                    </td>
                    <td className="py-3 px-3 font-body text-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {t.date}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <TransportStatusBadge status={t.status} />
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openQuickModal(t)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs font-semibold hover:border-brand-gold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                          <span>Modifier</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(
                              `/kallahmou/suivi/detail?reference=${encodeURIComponent(t.reference)}`
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold hover:bg-light-primary-container cursor-pointer"
                        >
                          <span>Voir le suivi</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal rapide de mise à jour */}
      {modalTransport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tracking-modal-title"
        >
          <div className="w-full max-w-2xl rounded-lg bg-light-surface border border-light-outline-variant shadow-lg flex flex-col my-8">
            <div className="px-6 py-4 border-b border-light-outline-variant/60 flex items-start justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-xs font-medium text-light-secondary uppercase tracking-wider">
                  Mise à jour rapide du suivi
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    id="tracking-modal-title"
                    className="font-headline text-2xl text-light-on-surface tabular-nums"
                  >
                    {modalTransport.reference}
                  </h2>
                  <TransportStatusBadge status={modalTransport.status} />
                </div>
              </div>
              <button
                type="button"
                aria-label="Fermer la fiche"
                onClick={() => setModalTransport(null)}
                className="w-9 h-9 rounded border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/50">
                  <span className="font-label text-xs text-light-on-surface-variant block">
                    Client
                  </span>
                  <span className="font-label text-sm font-semibold text-light-on-surface">
                    {modalTransport.clientName}
                  </span>
                  <span className="font-body text-xs text-light-on-surface-variant block tabular-nums">
                    {modalTransport.phone}
                  </span>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/50">
                  <span className="font-label text-xs text-light-on-surface-variant block">
                    Trajet
                  </span>
                  <span className="font-label text-sm font-semibold text-light-on-surface">
                    {modalTransport.departure} → {modalTransport.destination}
                  </span>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/50">
                  <span className="font-label text-xs text-light-on-surface-variant block">
                    Date prévue
                  </span>
                  <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                    {modalTransport.date}
                  </span>
                </div>
              </div>

              <ol className="flex flex-col gap-2">
                {STEP_LIST.map((s) => {
                  const done = modalTransport.step > s.step;
                  const current = modalTransport.step === s.step;
                  const time = modalTransport.stepTimes?.[String(s.step) as '1' | '2' | '3' | '4'];
                  return (
                    <li
                      key={s.step}
                      className={`px-3.5 py-2.5 rounded border flex items-center justify-between gap-3 ${
                        current
                          ? 'bg-light-secondary-container/30 border-brand-gold'
                          : done
                          ? 'bg-light-surface border-light-outline-variant'
                          : 'bg-light-surface-container-low/60 border-light-outline-variant/50 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-brand-navy" aria-hidden="true" />
                        ) : current ? (
                          <Clock className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                        ) : (
                          <span className="w-4 h-4 inline-flex items-center justify-center text-xs font-semibold tabular-nums">
                            {s.step}
                          </span>
                        )}
                        <span className="font-label text-sm font-semibold text-light-on-surface">
                          {s.label}
                        </span>
                      </div>
                      <span className="font-body text-xs text-light-on-surface-variant tabular-nums">
                        {time || 'En attente'}
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="pt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-t border-light-outline-variant/60">
                <div className="flex-1 flex flex-col gap-1">
                  <label
                    htmlFor="modal-status-select"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Sélectionner le nouveau statut
                  </label>
                  <select
                    id="modal-status-select"
                    value={modalStep}
                    onChange={(e) =>
                      setModalStep(Number(e.target.value) as 0 | 1 | 2 | 3 | 4)
                    }
                    className="rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm py-2.5 px-3 focus:border-brand-navy"
                  >
                    <option value={1}>1. Transport confirmé</option>
                    <option value={2}>2. Chargement effectué</option>
                    <option value={3}>3. En cours de transport</option>
                    <option value={4}>4. Livraison effectuée</option>
                    <option value={0}>Transport annulé</option>
                  </select>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveModalStep}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Enregistrement…' : 'Enregistrer la modification'}</span>
                </button>
              </div>

              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const ref = modalTransport.reference;
                    setModalTransport(null);
                    onNavigate(`/suivi?reference=${encodeURIComponent(ref)}`);
                  }}
                  className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-secondary hover:underline tabular-nums cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>/suivi?reference={modalTransport.reference}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ref = modalTransport.reference;
                    setModalTransport(null);
                    onNavigate(`/kallahmou/suivi/detail?reference=${encodeURIComponent(ref)}`);
                  }}
                  className="font-label text-sm font-semibold text-brand-navy hover:underline cursor-pointer"
                >
                  Ouvrir la fiche complète →
                </button>
              </div>
            </div>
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
