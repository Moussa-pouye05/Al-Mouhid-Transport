import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { QuoteStatusBadge } from '../components/StatusBadge';
import {
  acceptQuoteAndCreateTransport,
  fetchAdminQuotes,
  formatFrenchDate,
  updateAdminQuoteStatus,
} from '../services/transportService';
import type { QuoteRequest, QuoteStatus } from '../types/transport';

interface AdminQuotesPageProps {
  onNavigate: (path: string) => void;
}

export function AdminQuotesPage({ onNavigate }: AdminQuotesPageProps) {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | QuoteStatus>('ALL');
  const [modalQuote, setModalQuote] = useState<QuoteRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadQuotes = async () => {
    setLoading(true);
    try {
      const list = await fetchAdminQuotes();
      setQuotes(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotes();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const filteredQuotes = quotes.filter((q) => {
    const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      q.reference.toLowerCase().includes(term) ||
      q.clientName.toLowerCase().includes(term) ||
      q.phone.toLowerCase().includes(term) ||
      q.departure.toLowerCase().includes(term) ||
      q.destinations.some((d) => d.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (quote: QuoteRequest, nextStatus: QuoteStatus) => {
    setBusy(true);
    try {
      await updateAdminQuoteStatus(quote.id, nextStatus);
      const updated: QuoteRequest = {
        ...quote,
        status: nextStatus,
        trackingRef: nextStatus === 'Annulé' ? '' : quote.trackingRef,
      };
      setQuotes((prev) => prev.map((q) => (q.id === quote.id ? updated : q)));
      setModalQuote(updated);
      showToast(`Statut mis à jour : ${nextStatus}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptAndGenerate = async (quote: QuoteRequest) => {
    setBusy(true);
    try {
      const trackingRef = await acceptQuoteAndCreateTransport(quote);
      const updated: QuoteRequest = {
        ...quote,
        status: 'Accepté',
        trackingRef,
      };
      setQuotes((prev) => prev.map((q) => (q.id === quote.id ? updated : q)));
      setModalQuote(updated);
      showToast(`Devis accepté — Numéro de suivi ${trackingRef} créé.`);
    } finally {
      setBusy(false);
    }
  };

  const kpiAll = quotes.length;
  const kpiPending = quotes.filter((q) => q.status === 'À contacter').length;
  const kpiSent = quotes.filter((q) => q.status === 'Devis envoyé').length;
  const kpiAccepted = quotes.filter((q) => q.status === 'Accepté').length;

  return (
    <AdminLayout
      activeSection="devis"
      topbarTitle="Demandes de devis"
      onNavigate={onNavigate}
    >
      {/* INDICATEURS CLÉS DES DEMANDES DE DEVIS */}
      <section
        aria-label="Indicateurs des demandes de devis"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-sm font-semibold text-light-on-surface-variant">
            Toutes les demandes
          </span>
          <span className="font-headline text-2xl text-light-on-surface tabular-nums">
            {loading ? '—' : kpiAll}
          </span>
        </div>
        <div className="rounded-lg bg-light-surface border border-brand-gold p-4 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-sm font-semibold text-light-secondary">
            À contacter
          </span>
          <span className="font-headline text-2xl text-light-secondary tabular-nums">
            {loading ? '—' : kpiPending}
          </span>
        </div>
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-sm font-semibold text-light-on-surface-variant">
            Devis envoyé
          </span>
          <span className="font-headline text-2xl text-light-on-surface tabular-nums">
            {loading ? '—' : kpiSent}
          </span>
        </div>
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-sm font-semibold text-light-on-surface-variant">
            Acceptés
          </span>
          <span className="font-headline text-2xl text-light-on-surface tabular-nums">
            {loading ? '—' : kpiAccepted}
          </span>
        </div>
      </section>

      {/* BARRE DE RECHERCHE & FILTRE */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par référence, client, téléphone ou destination..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-10 pr-4 py-2.5 font-body text-sm text-light-on-surface focus:border-brand-gold focus:ring-1 focus:ring-brand-gold"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="quotes-status-filter"
            className="font-label text-sm font-semibold text-light-on-surface-variant whitespace-nowrap"
          >
            Statut :
          </label>
          <select
            id="quotes-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | QuoteStatus)}
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-sm text-light-on-surface focus:border-brand-gold"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="À contacter">À contacter</option>
            <option value="Devis envoyé">Devis envoyé</option>
            <option value="Accepté">Accepté</option>
            <option value="Annulé">Annulé</option>
          </select>
        </div>
      </div>

      {/* TABLEAU DES DEMANDES DE DEVIS */}
      <section className="rounded-lg bg-light-surface border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title font-semibold text-lg text-light-on-surface">
            Liste des demandes de devis
          </h2>
          <span className="font-body text-sm text-light-on-surface-variant tabular-nums">
            {filteredQuotes.length} demande{filteredQuotes.length > 1 ? 's' : ''} affichée
            {filteredQuotes.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Référence
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Client
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Téléphone
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Trajet
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Chargement
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Date
                </th>
                <th className="py-3 px-3 font-label text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Statut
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
                    Chargement des demandes de devis…
                  </td>
                </tr>
              ) : filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-sm text-light-on-surface-variant">
                    Aucune demande ne correspond à votre recherche.
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((q) => {
                  const fullPhone = q.phone.startsWith('+')
                    ? q.phone
                    : `${q.countryCode} ${q.phone}`;
                  return (
                    <tr
                      key={q.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors"
                    >
                      <td className="py-3 px-3 font-label text-sm font-semibold text-light-on-surface tabular-nums whitespace-nowrap">
                        {q.reference}
                      </td>
                      <td className="py-3 px-3 font-body text-sm text-light-on-surface whitespace-nowrap">
                        {q.clientName}
                      </td>
                      <td className="py-3 px-3 font-body text-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {fullPhone}
                      </td>
                      <td className="py-3 px-3 font-body text-sm text-light-on-surface whitespace-nowrap">
                        {q.departure.split(' (')[0]} → {q.destinations.join(' → ')}
                      </td>
                      <td className="py-3 px-3 font-body text-sm text-light-on-surface-variant whitespace-nowrap">
                        {q.cargoType}
                      </td>
                      <td className="py-3 px-3 font-body text-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {formatFrenchDate(q.preferredDate) || q.preferredDate}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <QuoteStatusBadge status={q.status} />
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setModalQuote(q)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs font-semibold hover:border-brand-gold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                            <span>Examiner</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(`/kallahmou/devis/detail?id=${encodeURIComponent(q.id)}`)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold hover:bg-light-primary-container cursor-pointer"
                          >
                            <span>Ouvrir</span>
                          </button>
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

      {/* MODAL DÉTAIL RAPIDE D'UNE DEMANDE DE DEVIS */}
      {modalQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-quote-title"
        >
          <div className="w-full max-w-2xl rounded-lg bg-light-surface border border-light-outline-variant shadow-lg flex flex-col my-8">
            <div className="px-6 py-4 border-b border-light-outline-variant/60 flex items-start justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-xs font-medium text-light-secondary uppercase tracking-wider">
                  Traitement d&apos;une demande de devis
                </span>
                <div className="flex items-center gap-2.5">
                  <h2
                    id="modal-quote-title"
                    className="font-headline text-2xl text-light-on-surface tabular-nums"
                  >
                    {modalQuote.reference}
                  </h2>
                  <QuoteStatusBadge status={modalQuote.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalQuote(null)}
                aria-label="Fermer la fiche"
                className="w-9 h-9 rounded border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant/60">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-xs text-light-on-surface-variant">Client</span>
                  <span className="font-title font-semibold text-base text-light-on-surface">
                    {modalQuote.clientName}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Téléphone
                  </span>
                  <span className="font-body text-sm text-light-on-surface tabular-nums">
                    {modalQuote.phone.startsWith('+')
                      ? modalQuote.phone
                      : `${modalQuote.countryCode} ${modalQuote.phone}`}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Lieu de départ
                  </span>
                  <span className="font-body text-sm text-light-on-surface">
                    {modalQuote.departure}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Destination(s)
                  </span>
                  <span className="font-body text-sm text-light-on-surface">
                    {modalQuote.destinations.join(' → ')}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Date &amp; créneau souhaités
                  </span>
                  <span className="font-body text-sm text-light-on-surface tabular-nums">
                    {formatFrenchDate(modalQuote.preferredDate)} • {modalQuote.timeSlot}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Type de chargement
                  </span>
                  <span className="font-body text-sm text-light-on-surface">
                    {modalQuote.cargoType}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-semibold text-light-on-surface">
                  Informations complémentaires
                </span>
                <p className="font-body text-sm text-light-on-surface-variant p-3 rounded bg-light-surface-container-low border border-light-outline-variant/60">
                  {modalQuote.notes || 'Aucune note complémentaire renseignée.'}
                </p>
              </div>

              {modalQuote.status === 'Accepté' && modalQuote.trackingRef && (
                <div className="p-4 rounded-md bg-brand-navy text-brand-white flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label text-xs text-brand-gold uppercase tracking-wider">
                        Devis accepté — Numéro de suivi généré
                      </span>
                      <span className="font-title font-semibold text-base text-brand-white tabular-nums">
                        Numéro de suivi : {modalQuote.trackingRef}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const ref = modalQuote.trackingRef;
                          setModalQuote(null);
                          onNavigate(`/suivi?reference=${encodeURIComponent(ref)}`);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-brand-white/25 text-brand-white font-label text-xs font-semibold hover:bg-brand-white/10 cursor-pointer"
                      >
                        <span>Lien client</span>
                        <ExternalLink className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const ref = modalQuote.trackingRef;
                          setModalQuote(null);
                          onNavigate(`/kallahmou/suivi/detail?reference=${encodeURIComponent(ref)}`);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-brand-gold text-on-brand-gold font-label text-xs font-semibold cursor-pointer"
                      >
                        <span>Gérer le suivi</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="p-3 rounded bg-brand-white/10 border border-brand-white/15 flex flex-col gap-1">
                    <span className="font-label text-xs text-brand-gold">
                      Aperçu du message WhatsApp client :
                    </span>
                    <p className="font-body text-xs text-brand-white/90">
                      Bonjour {modalQuote.clientName}, votre transport AL MOUHID TRANSPORT (
                      {modalQuote.departure.split(' (')[0]} → {modalQuote.destinations.join(' → ')})
                      est confirmé. Votre numéro de suivi : {modalQuote.trackingRef}. Suivez votre
                      trajet ici : {window.location.origin}/suivi?reference=
                      {modalQuote.trackingRef}
                    </p>
                  </div>
                </div>
              )}

              {/* Actions administrateur */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-light-outline-variant/60">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusChange(modalQuote, 'Devis envoyé')}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low cursor-pointer disabled:opacity-60"
                  >
                    Devis envoyé
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusChange(modalQuote, 'Annulé')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-error/30 text-light-error font-label text-sm font-semibold hover:bg-light-error/5 cursor-pointer disabled:opacity-60"
                  >
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Annuler le devis</span>
                  </button>
                </div>

                {modalQuote.status !== 'Accepté' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleAcceptAndGenerate(modalQuote)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Accepter et générer le suivi</span>
                  </button>
                )}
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
