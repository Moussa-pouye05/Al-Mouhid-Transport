import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Headphones,
  LocateFixed,
  MessageCircle,
  Phone,
  PlusCircle,
  Trash2,
  Truck,
  Video,
} from 'lucide-react';
import { SenegalLocationAutocomplete } from '../components/SenegalLocationAutocomplete';
import { BRAND_CONTACT, FLEET_VEHICLES } from '../data/catalog';
import { submitPublicQuote } from '../services/transportService';
import type { QuoteRequest } from '../types/transport';

interface QuoteRequestPageProps {
  preselectedVehicle?: string;
  onNavigate: (path: string) => void;
  onQuoteSubmitted: (quote: QuoteRequest) => void;
}

export function QuoteRequestPage({
  preselectedVehicle = '',
  onNavigate,
  onQuoteSubmitted,
}: QuoteRequestPageProps) {
  const [countryCode, setCountryCode] = useState('+221');
  const [phone, setPhone] = useState('');
  const [departure, setDeparture] = useState('');
  const [destinations, setDestinations] = useState<string[]>(['']);
  const [cargoType, setCargoType] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState(preselectedVehicle);
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [notes, setNotes] = useState('');

  const [optionalOpen, setOptionalOpen] = useState(false);
  const [videoFileName, setVideoFileName] = useState('');
  const [coordinates, setCoordinates] = useState('');
  const [locationStatus, setLocationStatus] = useState(
    'Facilite le repérage exact du lieu de chargement.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setVehicleCategory(preselectedVehicle || '');
  }, [preselectedVehicle]);

  const hasPreselectedVehicle = Boolean(preselectedVehicle && preselectedVehicle.trim());

  const addDestinationField = () => {
    if (destinations.length >= 10) return;
    setDestinations((prev) => [...prev, '']);
  };

  const updateDestination = (index: number, value: string) => {
    setDestinations((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const removeDestination = (index: number) => {
    if (destinations.length <= 1) return;
    setDestinations((prev) => prev.filter((_, idx) => idx !== index));
  };

  const shareGeolocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('La géolocalisation n’est pas disponible sur ce navigateur.');
      return;
    }
    setLocationStatus('Recherche de votre position en cours…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        setCoordinates(coords);
        setLocationStatus(`Position enregistrée : ${coords}`);
      },
      () => {
        setLocationStatus(
          'Position non partagée (autorisation refusée ou indisponible).'
        );
      },
      { timeout: 10000 }
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const created = await submitPublicQuote({
        clientName: 'Client particulier',
        countryCode,
        phone,
        departure,
        destinations,
        cargoType,
        vehicleCategory: hasPreselectedVehicle ? vehicleCategory : '',
        preferredDate,
        timeSlot,
        notes,
        videoFileName,
        coordinates,
      });
      onQuoteSubmitted(created);
      onNavigate('/devis/confirmation');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer votre demande. Veuillez vérifier les champs obligatoires."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-light-surface-container-low flex flex-col">
      {/* SECTION 2 : EN-TÊTE DE PAGE */}
      <section className="w-full bg-brand-navy py-12 lg:py-16 border-b border-brand-white/10">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl mx-auto flex flex-col gap-4">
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
                Demander un devis
              </span>
            </nav>
            <div className="w-12 h-1 bg-brand-gold" aria-hidden="true" />
            <h1 className="font-headline text-3xl lg:text-4xl text-brand-white">
              Demander un devis de transport au Sénégal
            </h1>
            <p className="font-body text-lg text-light-on-primary-container text-pretty">
              Transport de bagages, taxi bagage à Dakar, déménagement de meubles ou livraison de
              marchandises : renseignez votre trajet pour recevoir rapidement une proposition
              adaptée.
            </p>
            <a
              href="/suivi"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/suivi');
              }}
              className="font-label text-sm font-semibold text-brand-gold hover:underline w-fit"
            >
              Vous avez déjà un numéro de suivi ? Consulter mon transport →
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 3 : FORMULAIRE DE DEMANDE DE DEVIS */}
      <section className="w-full py-10 lg:py-14">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl mx-auto flex flex-col gap-6">
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-6 sm:p-8 shadow-sm">
              <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                {/* PARTIE 1 : INFORMATIONS ESSENTIELLES */}
                <div className="flex flex-col gap-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-light-outline-variant/60">
                    <div>
                      <h2 className="font-headline text-2xl text-light-on-surface">
                        Informations essentielles
                      </h2>
                      <p className="font-body text-sm text-light-on-surface-variant mt-1">
                        Les champs marqués d&apos;un astérisque (
                        <span className="text-light-error font-semibold">*</span>) sont
                        obligatoires.
                      </p>
                    </div>
                    <span className="font-label text-xs font-semibold px-2.5 py-1 rounded bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60">
                      Étape rapide
                    </span>
                  </div>

                  {/* Véhicule souhaité : affiché et renseigné automatiquement uniquement si le client a choisi un véhicule */}
                  {hasPreselectedVehicle && (
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="devis-vehicle"
                        className="font-label text-sm font-semibold text-light-on-surface"
                      >
                        Véhicule souhaité
                      </label>
                      <div className="relative">
                        <Truck
                          className="w-4 h-4 text-light-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <select
                          id="devis-vehicle"
                          value={vehicleCategory}
                          onChange={(e) => setVehicleCategory(e.target.value)}
                          className="w-full rounded border border-brand-gold bg-light-surface-container-low text-light-on-surface font-body text-base font-medium py-3 pl-10 pr-4 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy"
                        >
                          {FLEET_VEHICLES.map((v) => (
                            <option key={v.id} value={v.name}>
                              {v.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* 1. Numéro de téléphone avec indicatif +221 */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="devis-phone"
                      className="font-label text-sm font-semibold text-light-on-surface"
                    >
                      Numéro de téléphone <span className="text-light-error">*</span>
                    </label>
                    <div className="flex items-stretch rounded border border-light-outline-variant bg-light-surface focus-within:border-brand-navy focus-within:ring-1 focus-within:ring-brand-navy overflow-hidden">
                      <label htmlFor="devis-country-code" className="sr-only">
                        Indicatif pays
                      </label>
                      <select
                        id="devis-country-code"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="border-0 border-r border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-sm font-semibold py-3 px-3 focus:ring-0 tabular-nums"
                      >
                        <option value="+221">SN +221</option>
                        <option value="+225">CI +225</option>
                        <option value="+223">ML +223</option>
                        <option value="+222">MR +222</option>
                        <option value="+33">FR +33</option>
                      </select>
                      <input
                        id="devis-phone"
                        type="tel"
                        required
                        autoComplete="tel-national"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="77 111 01 68"
                        className="flex-1 min-w-0 border-0 bg-light-surface text-light-on-surface font-body text-base py-3 px-3.5 focus:ring-0 tabular-nums placeholder:text-light-on-surface-variant/60"
                      />
                    </div>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Numéro sur lequel vous joindre par appel ou WhatsApp.
                    </p>
                  </div>

                  {/* 2. Lieu de départ */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="devis-departure"
                      className="font-label text-sm font-semibold text-light-on-surface"
                    >
                      Lieu de départ <span className="text-light-error">*</span>
                    </label>
                    <SenegalLocationAutocomplete
                      id="devis-departure"
                      icon="departure"
                      required
                      value={departure}
                      onChange={setDeparture}
                      placeholder="Ex. Parcelles Assainies, Niague, Touba, Ziguinchor…"
                    />
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Recherche sur les 14 régions du Sénégal (villes, communes, quartiers,
                      villages) ou saisie manuelle.
                    </p>
                  </div>

                  {/* 3. Destination */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="devis-destination-0"
                        className="font-label text-sm font-semibold text-light-on-surface"
                      >
                        Destination(s) <span className="text-light-error">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={addDestinationField}
                        className="inline-flex items-center gap-1 font-label text-sm font-semibold text-light-secondary hover:text-brand-navy transition-colors cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Ajouter une destination</span>
                      </button>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {destinations.map((dest, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="flex-1 min-w-0">
                            <SenegalLocationAutocomplete
                              id={`devis-destination-${idx}`}
                              icon="destination"
                              required
                              value={dest}
                              onChange={(val) => updateDestination(idx, val)}
                              placeholder={
                                idx === 0
                                  ? 'Ex. Thiès, Mbour, Saint-Louis, Kédougou…'
                                  : `Destination supplémentaire ${idx + 1}`
                              }
                            />
                          </div>
                          {destinations.length > 1 && (
                            <button
                              type="button"
                              aria-label={`Supprimer la destination ${idx + 1}`}
                              onClick={() => removeDestination(idx)}
                              className="inline-flex items-center justify-center w-11 h-12 rounded border border-light-outline-variant text-light-error hover:bg-light-error/10 transition-colors shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Vous pouvez indiquer une ou plusieurs adresses de livraison partout au Sénégal.
                    </p>
                  </div>

                  {/* 4. Type de chargement */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="devis-cargo-type"
                      className="font-label text-sm font-semibold text-light-on-surface"
                    >
                      Type de chargement <span className="text-light-error">*</span>
                    </label>
                    <select
                      id="devis-cargo-type"
                      required
                      value={cargoType}
                      onChange={(e) => setCargoType(e.target.value)}
                      className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-base py-3 px-3.5 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy"
                    >
                      <option value="" disabled>
                        Sélectionnez la nature de vos biens
                      </option>
                      <option value="Déménagement">Déménagement</option>
                      <option value="Meubles">Meubles</option>
                      <option value="Cartons">Cartons</option>
                      <option value="Marchandises">Marchandises</option>
                      <option value="Matériel">Matériel</option>
                      <option value="Livraison">Livraison</option>
                      <option value="Équipements">Équipements</option>
                      <option value="Autres">Autres</option>
                    </select>
                  </div>

                  {/* 5. Date souhaitée et créneau horaire */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="devis-date"
                        className="font-label text-sm font-semibold text-light-on-surface"
                      >
                        Date souhaitée <span className="text-light-error">*</span>
                      </label>
                      <input
                        id="devis-date"
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-base py-3 px-3.5 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="devis-time-slot"
                        className="font-label text-sm font-semibold text-light-on-surface"
                      >
                        Créneau horaire <span className="text-light-error">*</span>
                      </label>
                      <select
                        id="devis-time-slot"
                        required
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-base py-3 px-3.5 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy"
                      >
                        <option value="" disabled>
                          Choisir un créneau
                        </option>
                        <option value="Matin (08h - 12h)">Matin (08h - 12h)</option>
                        <option value="Après-midi (12h - 16h)">Après-midi (12h - 16h)</option>
                        <option value="Fin de journée (16h - 19h)">
                          Fin de journée (16h - 19h)
                        </option>
                        <option value="Flexible dans la journée">
                          Flexible dans la journée
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* 6. Description */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="devis-description"
                        className="font-label text-sm font-semibold text-light-on-surface"
                      >
                        Description
                      </label>
                      <span className="font-label text-xs font-medium text-light-secondary">
                        Facultatif
                      </span>
                    </div>
                    <textarea
                      id="devis-description"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex. Canapé 3 places, réfrigérateur, 15 cartons. Appartement au 2e étage sans ascenseur, besoin d'emballage."
                      className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-base py-3 px-3.5 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy placeholder:text-light-on-surface-variant/60"
                    />
                  </div>
                </div>

                {/* PARTIE 2 : INFORMATIONS COMPLÉMENTAIRES (VIDÉO, PARTAGE POSITION) */}
                <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={optionalOpen}
                    onClick={() => setOptionalOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-light-surface transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlusCircle
                        className="w-5 h-5 text-light-secondary shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-title font-semibold text-base text-light-on-surface">
                        Informations complémentaires (vidéo, partage position)
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-light-on-surface-variant shrink-0 transition-transform ${
                        optionalOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {optionalOpen && (
                    <div className="border-t border-light-outline-variant/60 bg-light-surface p-6 flex flex-col gap-6">
                      {/* Vidéo du chargement */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="devis-video"
                            className="font-label text-sm font-semibold text-light-on-surface"
                          >
                            Vidéo du chargement
                          </label>
                          <span className="font-label text-xs font-medium text-light-secondary">
                            Facultatif
                          </span>
                        </div>
                        <label
                          htmlFor="devis-video"
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded border border-dashed border-light-outline-variant bg-light-surface-container-low hover:border-brand-navy transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <Video className="w-5 h-5 text-brand-navy shrink-0" aria-hidden="true" />
                            <div className="flex flex-col">
                              <span className="font-label text-sm font-semibold text-light-on-surface">
                                {videoFileName
                                  ? `Vidéo sélectionnée : ${videoFileName}`
                                  : 'Joindre une courte vidéo de vos biens'}
                              </span>
                              <span className="font-body text-sm text-light-on-surface-variant">
                                Aide notre équipe à évaluer le volume et la nature du chargement.
                              </span>
                            </div>
                          </div>
                          <span className="font-label text-sm font-semibold px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface shrink-0">
                            Choisir un fichier
                          </span>
                        </label>
                        <input
                          id="devis-video"
                          type="file"
                          accept="video/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            setVideoFileName(file ? file.name : '');
                          }}
                        />
                      </div>

                      {/* Partager ma position */}
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-sm font-semibold text-light-on-surface">
                            Partage de position
                          </span>
                          <span className="font-label text-xs font-medium text-light-secondary">
                            Facultatif
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <button
                            type="button"
                            onClick={shareGeolocation}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low w-fit cursor-pointer"
                          >
                            <LocateFixed
                              className="w-4 h-4 text-light-secondary"
                              aria-hidden="true"
                            />
                            <span>Partager ma position</span>
                          </button>
                          <span className="font-body text-sm text-light-on-surface-variant">
                            {locationStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <p className="font-body text-sm text-light-error bg-light-error/10 border border-light-error/30 rounded px-4 py-3">
                    {errorMsg}
                  </p>
                )}

                {/* BOUTON D'ENVOI PRINCIPAL */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Réponse rapide par téléphone ou WhatsApp.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded bg-light-primary text-light-on-primary font-label text-[15px] font-semibold transition-colors hover:bg-light-primary-container disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {submitting ? 'Envoi en cours…' : 'Envoyer ma demande de devis'}
                    </span>
                  </button>
                </div>
              </form>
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
