import { useState } from 'react';
import { COVERAGE_CITIES } from '../data/catalog';

interface SenegalCoverageMapProps {
  selectedCity?: string | null;
  onSelectCity?: (city: string) => void;
}

export function SenegalCoverageMap({
  selectedCity,
  onSelectCity,
}: SenegalCoverageMapProps) {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const activeCity = selectedCity || hoveredCity || 'Dakar';
  const activeMeta =
    COVERAGE_CITIES.find((c) => c.name === activeCity) || COVERAGE_CITIES[0];

  const dakar = COVERAGE_CITIES[0];

  return (
    <div className="relative rounded-lg overflow-hidden bg-brand-navy border border-brand-navy/20 p-5 sm:p-7 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-col">
          <span className="font-label text-xs uppercase tracking-widest text-brand-gold">
            Réseau national AMT
          </span>
          <span className="font-headline text-lg text-brand-white">
            Couverture routière du Sénégal
          </span>
        </div>
        <div className="px-3 py-1.5 rounded bg-brand-white/10 border border-brand-white/15">
          <span className="font-label text-xs text-brand-white">
            {activeMeta.name} — <span className="text-brand-gold">{activeMeta.region}</span>
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 540 430"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Carte de la couverture nationale au Sénégal : Dakar, Thiès, Saint-Louis, Kaolack, Tambacounda et Ziguinchor"
      >
        <defs>
          <radialGradient id="senegalBgGlow" cx="35%" cy="45%" r="70%">
            <stop offset="0%" stopColor="#1D3358" />
            <stop offset="100%" stopColor="#101F38" />
          </radialGradient>
        </defs>

        <rect width="540" height="430" rx="10" fill="url(#senegalBgGlow)" />

        {/* Subtle latitude/longitude grid */}
        <g stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1">
          <line x1="0" y1="105" x2="540" y2="105" />
          <line x1="0" y1="215" x2="540" y2="215" />
          <line x1="0" y1="325" x2="540" y2="325" />
          <line x1="135" y1="0" x2="135" y2="430" />
          <line x1="270" y1="0" x2="270" y2="430" />
          <line x1="405" y1="0" x2="405" y2="430" />
        </g>

        {/* Stylized Senegal Territory Silhouette */}
        <path
          d="M122,42 L188,36 L252,58 L334,114 L416,170 L468,244 L452,320 L402,380 L306,368 L224,352 L205,378 L120,382 L94,354 L126,336 L124,296 L92,238 L52,190 L76,144 L104,96 Z"
          fill="#22304A"
          stroke="#C49A45"
          strokeWidth="2"
          strokeOpacity="0.7"
          strokeLinejoin="round"
        />

        {/* Gambia river cutout indicator */}
        <path
          d="M108,292 Q196,296 276,292"
          fill="none"
          stroke="#101F38"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M108,292 Q196,296 276,292"
          fill="none"
          stroke="#C49A45"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Routes connecting Dakar hub to major regions */}
        <g fill="none" strokeLinecap="round">
          {COVERAGE_CITIES.slice(1).map((city) => {
            const isHighlighted = activeCity === city.name;
            const midX = (dakar.x + city.x) / 2;
            const midY = (dakar.y + city.y) / 2 - 18;
            return (
              <path
                key={`route-${city.name}`}
                d={`M ${dakar.x} ${dakar.y} Q ${midX} ${midY} ${city.x} ${city.y}`}
                stroke="#C49A45"
                strokeWidth={isHighlighted ? 2.75 : 1.75}
                strokeOpacity={isHighlighted ? 1 : 0.55}
                strokeDasharray={isHighlighted ? undefined : '5 4'}
              />
            );
          })}
        </g>

        {/* City Markers */}
        {COVERAGE_CITIES.map((city) => {
          const isDakar = city.name === 'Dakar';
          const isActive = activeCity === city.name;
          return (
            <g
              key={city.name}
              transform={`translate(${city.x}, ${city.y})`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredCity(city.name)}
              onMouseLeave={() => setHoveredCity(null)}
              onClick={() => onSelectCity?.(city.name)}
            >
              <circle
                r={isDakar ? 14 : isActive ? 12 : 9}
                fill="#C49A45"
                fillOpacity={isActive || isDakar ? 0.25 : 0.14}
              />
              <circle
                r={isDakar ? 6 : 5}
                fill={isActive || isDakar ? '#C49A45' : '#FFFFFF'}
                stroke="#101F38"
                strokeWidth="2"
              />
              <rect
                x={isDakar ? -28 : 11}
                y={isDakar ? -30 : -11}
                width={city.name.length * 7.2 + 16}
                height="22"
                rx="4"
                fill={isActive ? '#C49A45' : '#101F38'}
                fillOpacity={isActive ? 1 : 0.92}
                stroke="#C49A45"
                strokeOpacity={isActive ? 1 : 0.45}
                strokeWidth="1"
              />
              <text
                x={isDakar ? -20 : 19}
                y={isDakar ? -15 : 4}
                fill={isActive ? '#101F38' : '#FFFFFF'}
                fontSize="11.5"
                fontWeight="600"
                fontFamily="Instrument Sans, sans-serif"
              >
                {city.name}
              </text>
            </g>
          );
        })}

        {/* Atlantic coast water label */}
        <text
          x="22"
          y="398"
          fill="#D7E2FF"
          fillOpacity="0.45"
          fontSize="11"
          fontStyle="italic"
          fontFamily="Instrument Sans, sans-serif"
        >
          Océan Atlantique · Axe Dakar → Toutes régions
        </text>
      </svg>
    </div>
  );
}
