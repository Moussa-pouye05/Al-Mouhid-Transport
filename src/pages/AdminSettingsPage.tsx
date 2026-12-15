import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Database, Save } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { DEFAULT_APP_SETTINGS } from '../data/catalog';
import {
  checkSeedState,
  fetchAppSettings,
  saveAppSettings,
  seedInitialDemoDataset,
} from '../services/transportService';
import type { AppSettings } from '../types/transport';

interface AdminSettingsPageProps {
  onNavigate: (path: string) => void;
}

export function AdminSettingsPage({ onNavigate }: AdminSettingsPageProps) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alreadySeeded, setAlreadySeeded] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchAppSettings(), checkSeedState()])
      .then(([cfg, seeded]) => {
        setSettings(cfg);
        setAlreadySeeded(seeded);
      })
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAppSettings(settings);
      showToast('Paramètres enregistrés avec succès.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialDemoDataset();
      setAlreadySeeded(true);
      showToast('Jeu de données de démonstration initialisé dans Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <AdminLayout
      activeSection="parametres"
      topbarTitle="Paramètres"
      onNavigate={onNavigate}
    >
      <div className="max-w-3xl flex flex-col gap-6">
        <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 shadow-sm flex flex-col gap-5">
          <div className="pb-3 border-b border-light-outline-variant/60">
            <h2 className="font-title font-semibold text-lg text-light-on-surface">
              Coordonnées &amp; modèles de messages
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant mt-1">
              Paramètres de contact et modèle utilisé pour les confirmations clients WhatsApp.
            </p>
          </div>

          {loading ? (
            <p className="font-body text-sm text-light-on-surface-variant">
              Chargement des paramètres…
            </p>
          ) : (
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="cfg-phone"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Téléphone affiché
                  </label>
                  <input
                    id="cfg-phone"
                    type="text"
                    value={settings.companyPhone}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, companyPhone: e.target.value }))
                    }
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-sm text-light-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="cfg-wa"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Numéro WhatsApp (indicatif sans +)
                  </label>
                  <input
                    id="cfg-wa"
                    type="text"
                    value={settings.whatsappNumber}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                    }
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-sm text-light-on-surface tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cfg-email"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  E-mail de contact
                </label>
                <input
                  id="cfg-email"
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, contactEmail: e.target.value }))
                  }
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-sm text-light-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cfg-template"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Modèle de message de confirmation WhatsApp
                </label>
                <textarea
                  id="cfg-template"
                  rows={3}
                  value={settings.confirmTemplate}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, confirmTemplate: e.target.value }))
                  }
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-sm text-light-on-surface"
                />
                <span className="font-body text-xs text-light-on-surface-variant">
                  Variables disponibles : {'{client}'}, {'{ref}'}, {'{url}'}
                </span>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}</span>
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="rounded-lg bg-light-surface border border-light-outline-variant p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-title font-semibold text-base text-light-on-surface">
              Données initiales de démonstration
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              {alreadySeeded
                ? 'Le jeu de données initial (devis et suivis exemples) a déjà été chargé.'
                : 'Chargez les 5 devis et 5 transports de démonstration dans Firestore.'}
            </p>
          </div>
          {alreadySeeded ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-surface-container text-light-on-surface font-label text-xs font-semibold whitespace-nowrap">
              <CheckCircle2 className="w-4 h-4 text-light-secondary" aria-hidden="true" />
              <span>Initialisé</span>
            </span>
          ) : (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Database className="w-4 h-4" aria-hidden="true" />
              <span>{seeding ? 'Initialisation…' : 'Initialiser la démo'}</span>
            </button>
          )}
        </section>
      </div>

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
