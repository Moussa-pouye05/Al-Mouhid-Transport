import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { SENEGAL_MAP_LOCALITIES, type SenegalLocality } from '../data/catalog';
import { DEFAULT_VIEWPORT, PREMIUM_EASE, useIsCompactMotion } from './MotionPrimitives';

interface SenegalCoverageMapProps {
  selectedCity?: string | null;
  onSelectCity?: (city: string) => void;
}

// Emprise géographique réelle du Sénégal (WGS84)
const SENEGAL_BOUNDS: L.LatLngBoundsExpression = [
  [12.22, -17.68],
  [16.72, -11.28],
];

// Emprise resserrée sur la presqu'île du Cap-Vert (Dakar, Pikine, Guédiawaye, Rufisque)
const GRAND_DAKAR_BOUNDS: L.LatLngBoundsExpression = [
  [14.66, -17.52],
  [14.81, -17.22],
];

// Limites maximales de déplacement pour garder la carte centrée autour du Sénégal
const SENEGAL_MAX_BOUNDS: L.LatLngBoundsExpression = [
  [10.2, -19.8],
  [18.8, -9.0],
];

function createMarkerIcon(
  locality: SenegalLocality,
  isSelected: boolean,
  index: number,
  withIntroStagger: boolean
): L.DivIcon {
  const staggerClass = withIntroStagger ? ' amt-marker-stagger' : '';
  const delayStyle = withIntroStagger ? ` style="--amt-delay:${Math.min(index * 45, 720)}ms"` : '';

  if (locality.isHub) {
    return L.divIcon({
      className: 'amt-marker-wrapper',
      html: `<div class="amt-marker-hub${staggerClass}"${delayStyle}><span class="amt-marker-hub-ring"></span><span class="amt-marker-hub-dot"></span></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -14],
    });
  }

  const selectedClass = isSelected ? ' amt-marker-city--selected' : '';
  return L.divIcon({
    className: 'amt-marker-wrapper',
    html: `<div class="amt-marker-city${selectedClass}${staggerClass}"${delayStyle}></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });
}

function buildPopupElement(locality: SenegalLocality): HTMLElement {
  const container = document.createElement('div');

  const header = document.createElement('div');
  header.className = 'amt-popup-header';

  const badge = document.createElement('span');
  badge.className = 'amt-popup-badge';
  badge.textContent = locality.isHub
    ? 'Point de départ principal'
    : locality.isDakarMetro
      ? 'Agglomération de Dakar'
      : 'Intervention sur demande';

  const title = document.createElement('p');
  title.className = 'amt-popup-title';
  title.textContent = locality.name;

  const region = document.createElement('p');
  region.className = 'amt-popup-region';
  region.textContent = locality.region;

  header.appendChild(badge);
  header.appendChild(title);
  header.appendChild(region);

  const body = document.createElement('p');
  body.className = 'amt-popup-body';
  body.textContent = locality.summary;

  container.appendChild(header);
  container.appendChild(body);
  return container;
}

export function SenegalCoverageMap({
  selectedCity,
  onSelectCity,
}: SenegalCoverageMapProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectCityRef = useRef(onSelectCity);
  const selectedCityRef = useRef(selectedCity);
  const hasMountedSelectionRef = useRef(false);
  const skipNextFlyToRef = useRef(false);
  const hasFinishedIntroRef = useRef(false);

  const prefersReduced = useReducedMotion();
  const isCompact = useIsCompactMotion();
  const isMapInView = useInView(wrapperRef, { once: true, amount: 0.15 });

  const [activeLocalityName, setActiveLocalityName] = useState<string>(selectedCity || 'Dakar');
  const [tileErrorCount, setTileErrorCount] = useState<number>(0);

  useEffect(() => {
    onSelectCityRef.current = onSelectCity;
  }, [onSelectCity]);

  useEffect(() => {
    selectedCityRef.current = selectedCity;
  }, [selectedCity]);

  useEffect(() => {
    if (!isMapInView || prefersReduced) return;
    const timer = window.setTimeout(() => {
      hasFinishedIntroRef.current = true;
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [isMapInView, prefersReduced]);

  // Initialisation de la carte Leaflet + OpenStreetMap
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [14.4974, -14.4524],
      zoom: 6,
      minZoom: 5,
      maxZoom: 15,
      maxBounds: SENEGAL_MAX_BOUNDS,
      maxBoundsViscosity: 0.75,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    });

    tileLayer.on('tileerror', () => {
      setTileErrorCount((prev) => prev + 1);
    });
    tileLayer.on('tileload', () => {
      setTileErrorCount(0);
    });

    tileLayer.addTo(map);

    // Cadrage initial affichant l'ensemble du territoire sénégalais
    map.fitBounds(SENEGAL_BOUNDS, { padding: [24, 24] });

    const markersMap = new Map<string, L.Marker>();
    const initialReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    SENEGAL_MAP_LOCALITIES.forEach((locality, idx) => {
      const marker = L.marker([locality.lat, locality.lng], {
        icon: createMarkerIcon(locality, locality.name === 'Dakar', idx, !initialReduced),
        title: `${locality.name} — ${locality.region}`,
        zIndexOffset: locality.isHub ? 600 : locality.isDakarMetro ? 250 : 100,
      });

      marker.bindPopup(buildPopupElement(locality), {
        className: 'amt-leaflet-popup',
        maxWidth: 265,
        closeButton: true,
      });

      if (locality.isHub) {
        marker.bindTooltip('Dakar (Départ)', {
          permanent: true,
          direction: 'bottom',
          offset: [0, 14],
          className: 'amt-leaflet-tooltip',
        });
      } else {
        marker.bindTooltip(locality.name, {
          direction: 'top',
          offset: [0, -10],
          className: 'amt-leaflet-tooltip',
        });
      }

      marker.on('click', () => {
        if (selectedCityRef.current !== locality.name) {
          skipNextFlyToRef.current = true;
        }
        setActiveLocalityName(locality.name);
        onSelectCityRef.current?.(locality.name);
      });

      marker.addTo(map);
      markersMap.set(locality.name, marker);
    });

    mapInstanceRef.current = map;
    markersRef.current = markersMap;

    // Recalcul automatique des dimensions de tuiles sur mobile, tablette et ordinateur
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    const invalidateTimer = window.setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(SENEGAL_BOUNDS, { padding: [24, 24] });
    }, 150);

    return () => {
      window.clearTimeout(invalidateTimer);
      resizeObserver.disconnect();
      markersMap.clear();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Synchronisation lorsque l'utilisateur sélectionne une ville depuis la liste ou la carte
  useEffect(() => {
    const targetName = selectedCity || 'Dakar';
    setActiveLocalityName(targetName);

    const map = mapInstanceRef.current;
    if (!map) return;

    // Au premier chargement, conserver le cadrage global sur tout le Sénégal et les marqueurs initiaux
    if (!hasMountedSelectionRef.current) {
      hasMountedSelectionRef.current = true;
      return;
    }

    hasFinishedIntroRef.current = true;

    // Mise à jour visuelle des icônes sélectionnées sans rejouer l'animation d'entrée
    SENEGAL_MAP_LOCALITIES.forEach((locality, idx) => {
      const marker = markersRef.current.get(locality.name);
      if (marker) {
        marker.setIcon(createMarkerIcon(locality, locality.name === targetName, idx, false));
      }
    });

    if (skipNextFlyToRef.current) {
      skipNextFlyToRef.current = false;
      return;
    }

    const locality = SENEGAL_MAP_LOCALITIES.find((c) => c.name === targetName);
    const marker = markersRef.current.get(targetName);
    if (!locality || !marker) return;

    const targetZoom = locality.isDakarMetro ? Math.max(map.getZoom(), 11) : Math.max(map.getZoom(), 8);
    map.flyTo([locality.lat, locality.lng], targetZoom, {
      duration: prefersReduced ? 0 : 0.65,
      animate: !prefersReduced,
    });
    marker.openPopup();
  }, [selectedCity, prefersReduced]);

  const handleResetSenegalView = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.closePopup();
    map.fitBounds(SENEGAL_BOUNDS, { padding: [24, 24], animate: !prefersReduced });
  };

  const handleFocusGrandDakar = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (selectedCityRef.current !== 'Dakar') {
      skipNextFlyToRef.current = true;
    }
    map.fitBounds(GRAND_DAKAR_BOUNDS, { padding: [28, 28], animate: !prefersReduced });
    setActiveLocalityName('Dakar');
    onSelectCity?.('Dakar');
    markersRef.current.get('Dakar')?.openPopup();
  };

  const activeMeta =
    SENEGAL_MAP_LOCALITIES.find((c) => c.name === activeLocalityName) || SENEGAL_MAP_LOCALITIES[0];

  const markersStateClass = prefersReduced
    ? ''
    : isMapInView
      ? 'amt-map-markers-visible'
      : 'amt-map-markers-pending';

  return (
    <motion.div
      ref={wrapperRef}
      initial={prefersReduced ? false : { opacity: 0, y: isCompact ? 10 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={DEFAULT_VIEWPORT}
      transition={{ duration: isCompact ? 0.45 : 0.6, ease: PREMIUM_EASE }}
      className="rounded-lg overflow-hidden bg-brand-navy border border-brand-navy/25 shadow-md"
    >
      {/* En-tête de la carte */}
      <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-brand-gold/25">
        <div className="flex flex-col">
          <span className="font-label text-[11px] font-semibold uppercase tracking-widest text-brand-gold">
            Carte réelle · OpenStreetMap
          </span>
          <div className="min-h-[1.6rem] flex items-center overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeMeta.name}
                initial={prefersReduced ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: PREMIUM_EASE }}
                className="font-headline text-base sm:text-lg text-brand-white leading-snug"
              >
                Sénégal — {activeMeta.name}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleFocusGrandDakar}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-brand-gold/15 border border-brand-gold/45 text-brand-white font-label text-xs font-semibold hover:bg-brand-gold hover:text-on-brand-gold transition-colors cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Grand Dakar</span>
          </button>
          <button
            type="button"
            onClick={handleResetSenegalView}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-brand-white/10 border border-brand-white/20 text-brand-white font-label text-xs font-semibold hover:bg-brand-white/20 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Vue Sénégal</span>
          </button>
        </div>
      </div>

      {/* Conteneur Leaflet (z-0 isolate empêche les calques Leaflet de passer au-dessus du header sticky) */}
      <div className={`relative z-0 isolate w-full h-[380px] sm:h-[440px] lg:h-[480px] ${markersStateClass}`}>
        <div
          ref={mapContainerRef}
          className="amt-leaflet-map w-full h-full"
          role="region"
          aria-label="Carte géographique interactive du Sénégal avec Dakar et les principales villes desservies par Al Mouhid Transport"
        />

        {tileErrorCount >= 4 && (
          <div className="pointer-events-none absolute bottom-10 left-3 right-3 z-[500] rounded bg-brand-navy/90 border border-brand-gold/50 px-3 py-2 text-xs text-brand-white">
            Le chargement des tuiles OpenStreetMap prend plus de temps que prévu. Vérifiez votre
            connexion Internet ou rechargez la page.
          </div>
        )}
      </div>

      {/* Légende Al Mouhid Transport */}
      <div className="px-4 sm:px-5 py-3.5 bg-brand-navy border-t border-brand-gold/25 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-brand-white">
          <div className="inline-flex items-center gap-2">
            <span
              className="inline-block w-3.5 h-3.5 rounded-full bg-brand-gold border-2 border-brand-white shadow-sm shrink-0"
              aria-hidden="true"
            />
            <span className="font-semibold">Dakar — Point de départ principal</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-full bg-brand-navy border-2 border-brand-gold shadow-sm shrink-0"
              aria-hidden="true"
            />
            <span className="text-light-on-primary-container font-medium">
              Principales villes et localités du Sénégal
            </span>
          </div>
        </div>

        <p className="flex items-start gap-2 font-body text-xs text-light-on-primary-container leading-relaxed">
          <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Al Mouhid Transport intervient à Dakar et dans les autres régions du Sénégal, selon les
            demandes. Cliquez sur un marqueur pour afficher les informations de la localité.
          </span>
        </p>
      </div>
    </motion.div>
  );
}
