export interface SenegalLocationResult {
  id: string;
  name: string;
  communeOrDepartment: string;
  region: string;
  placeType: string;
  displayValue: string;
  lat?: number;
  lon?: number;
  source: 'osm' | 'geonames' | 'ref';
  score: number;
}

interface CoreLocalityEntry {
  name: string;
  communeOrDepartment: string;
  region: string;
  placeType: string;
  aliases?: string[];
  importance: number;
}

// Référentiel administratif officiel (14 régions et principaux chefs-lieux/communes)
// utilisé uniquement pour le démarrage instantané dès la 1ère/2e lettre avant le retour
// complet des API géographiques OpenStreetMap & GeoNames.
const SENEGAL_CORE_LOCALITIES: CoreLocalityEntry[] = [
  // 14 capitales régionales
  { name: 'Dakar', communeOrDepartment: 'Département de Dakar', region: 'Région de Dakar', placeType: 'Capitale nationale', importance: 100 },
  { name: 'Thiès', communeOrDepartment: 'Département de Thiès', region: 'Région de Thiès', placeType: 'Capitale régionale', aliases: ['ties'], importance: 95 },
  { name: 'Saint-Louis', communeOrDepartment: 'Département de Saint-Louis', region: 'Région de Saint-Louis', placeType: 'Capitale régionale', aliases: ['st louis', 'ndar'], importance: 94 },
  { name: 'Kaolack', communeOrDepartment: 'Département de Kaolack', region: 'Région de Kaolack', placeType: 'Capitale régionale', importance: 92 },
  { name: 'Ziguinchor', communeOrDepartment: 'Département de Ziguinchor', region: 'Région de Ziguinchor', placeType: 'Capitale régionale', importance: 91 },
  { name: 'Tambacounda', communeOrDepartment: 'Département de Tambacounda', region: 'Région de Tambacounda', placeType: 'Capitale régionale', aliases: ['tamba'], importance: 90 },
  { name: 'Diourbel', communeOrDepartment: 'Département de Diourbel', region: 'Région de Diourbel', placeType: 'Capitale régionale', importance: 89 },
  { name: 'Louga', communeOrDepartment: 'Département de Louga', region: 'Région de Louga', placeType: 'Capitale régionale', importance: 88 },
  { name: 'Kolda', communeOrDepartment: 'Département de Kolda', region: 'Région de Kolda', placeType: 'Capitale régionale', importance: 87 },
  { name: 'Matam', communeOrDepartment: 'Département de Matam', region: 'Région de Matam', placeType: 'Capitale régionale', importance: 86 },
  { name: 'Fatick', communeOrDepartment: 'Département de Fatick', region: 'Région de Fatick', placeType: 'Capitale régionale', importance: 85 },
  { name: 'Kaffrine', communeOrDepartment: 'Département de Kaffrine', region: 'Région de Kaffrine', placeType: 'Capitale régionale', aliases: ['caffrine'], importance: 84 },
  { name: 'Sédhiou', communeOrDepartment: 'Département de Sédhiou', region: 'Région de Sédhiou', placeType: 'Capitale régionale', aliases: ['sediou'], importance: 83 },
  { name: 'Kédougou', communeOrDepartment: 'Département de Kédougou', region: 'Région de Kédougou', placeType: 'Capitale régionale', aliases: ['kedougo'], importance: 82 },

  // Communes & départements majeurs complémentaires
  { name: 'Touba', communeOrDepartment: 'Département de Mbacké', region: 'Région de Diourbel', placeType: 'Ville', importance: 93 },
  { name: 'Pikine', communeOrDepartment: 'Département de Pikine', region: 'Région de Dakar', placeType: 'Commune', importance: 90 },
  { name: 'Guédiawaye', communeOrDepartment: 'Département de Guédiawaye', region: 'Région de Dakar', placeType: 'Commune', aliases: ['guediaway'], importance: 89 },
  { name: 'Rufisque', communeOrDepartment: 'Département de Rufisque', region: 'Région de Dakar', placeType: 'Commune', importance: 88 },
  { name: 'Keur Massar', communeOrDepartment: 'Département de Keur Massar', region: 'Région de Dakar', placeType: 'Commune', importance: 87 },
  { name: 'Mbour', communeOrDepartment: 'Département de Mbour', region: 'Région de Thiès', placeType: 'Commune', aliases: ["m'bour"], importance: 89 },
  { name: 'Tivaouane', communeOrDepartment: 'Département de Tivaouane', region: 'Région de Thiès', placeType: 'Commune', importance: 84 },
  { name: 'Richard-Toll', communeOrDepartment: 'Département de Dagana', region: 'Région de Saint-Louis', placeType: 'Commune', importance: 84 },
  { name: 'Podor', communeOrDepartment: 'Département de Podor', region: 'Région de Saint-Louis', placeType: 'Commune', importance: 80 },
  { name: 'Dagana', communeOrDepartment: 'Département de Dagana', region: 'Région de Saint-Louis', placeType: 'Commune', importance: 79 },
  { name: 'Mbacké', communeOrDepartment: 'Département de Mbacké', region: 'Région de Diourbel', placeType: 'Commune', importance: 83 },
  { name: 'Bambey', communeOrDepartment: 'Département de Bambey', region: 'Région de Diourbel', placeType: 'Commune', importance: 78 },
  { name: 'Saly Portudal', communeOrDepartment: 'Département de Mbour', region: 'Région de Thiès', placeType: 'Localité', aliases: ['saly'], importance: 83 },
  { name: 'Diamniadio', communeOrDepartment: 'Département de Rufisque', region: 'Région de Dakar', placeType: 'Commune', importance: 82 },
  { name: 'Bargny', communeOrDepartment: 'Département de Rufisque', region: 'Région de Dakar', placeType: 'Commune', importance: 78 },
  { name: 'Joal-Fadiouth', communeOrDepartment: 'Département de Mbour', region: 'Région de Thiès', placeType: 'Commune', aliases: ['joal', 'fadiouth'], importance: 79 },
  { name: 'Kébémer', communeOrDepartment: 'Département de Kébémer', region: 'Région de Louga', placeType: 'Commune', importance: 77 },
  { name: 'Linguère', communeOrDepartment: 'Département de Linguère', region: 'Région de Louga', placeType: 'Commune', importance: 77 },
  { name: 'Ourossogui', communeOrDepartment: 'Département de Matam', region: 'Région de Matam', placeType: 'Commune', importance: 78 },
  { name: 'Kanel', communeOrDepartment: 'Département de Kanel', region: 'Région de Matam', placeType: 'Commune', importance: 76 },
  { name: 'Ranérou', communeOrDepartment: 'Département de Ranérou-Ferlo', region: 'Région de Matam', placeType: 'Commune', importance: 74 },
  { name: 'Vélingara', communeOrDepartment: 'Département de Vélingara', region: 'Région de Kolda', placeType: 'Commune', importance: 78 },
  { name: 'Médina Yoro Foulah', communeOrDepartment: 'Département de Médina Yoro Foulah', region: 'Région de Kolda', placeType: 'Commune', importance: 74 },
  { name: 'Bignona', communeOrDepartment: 'Département de Bignona', region: 'Région de Ziguinchor', placeType: 'Commune', importance: 79 },
  { name: 'Oussouye', communeOrDepartment: 'Département d’Oussouye', region: 'Région de Ziguinchor', placeType: 'Commune', importance: 76 },
  { name: 'Bounkiling', communeOrDepartment: 'Département de Bounkiling', region: 'Région de Sédhiou', placeType: 'Commune', importance: 75 },
  { name: 'Goudomp', communeOrDepartment: 'Département de Goudomp', region: 'Région de Sédhiou', placeType: 'Commune', importance: 75 },
  { name: 'Foundiougne', communeOrDepartment: 'Département de Foundiougne', region: 'Région de Fatick', placeType: 'Commune', importance: 76 },
  { name: 'Gossas', communeOrDepartment: 'Département de Gossas', region: 'Région de Fatick', placeType: 'Commune', importance: 75 },
  { name: 'Birkelane', communeOrDepartment: 'Département de Birkelane', region: 'Région de Kaffrine', placeType: 'Commune', importance: 74 },
  { name: 'Koungheul', communeOrDepartment: 'Département de Koungheul', region: 'Région de Kaffrine', placeType: 'Commune', importance: 75 },
  { name: 'Malem-Hodar', communeOrDepartment: 'Département de Malem-Hodar', region: 'Région de Kaffrine', placeType: 'Commune', importance: 73 },
  { name: 'Nioro du Rip', communeOrDepartment: 'Département de Nioro du Rip', region: 'Région de Kaolack', placeType: 'Commune', importance: 77 },
  { name: 'Guinguinéo', communeOrDepartment: 'Département de Guinguinéo', region: 'Région de Kaolack', placeType: 'Commune', importance: 75 },
  { name: 'Bakel', communeOrDepartment: 'Département de Bakel', region: 'Région de Tambacounda', placeType: 'Commune', importance: 77 },
  { name: 'Goudiry', communeOrDepartment: 'Département de Goudiry', region: 'Région de Tambacounda', placeType: 'Commune', importance: 74 },
  { name: 'Koumpentoum', communeOrDepartment: 'Département de Koumpentoum', region: 'Région de Tambacounda', placeType: 'Commune', importance: 75 },
  { name: 'Salémata', communeOrDepartment: 'Département de Salémata', region: 'Région de Kédougou', placeType: 'Commune', importance: 74 },
  { name: 'Saraya', communeOrDepartment: 'Département de Saraya', region: 'Région de Kédougou', placeType: 'Commune', importance: 74 },
];

const REGION_CANONICAL_MAP: Record<string, string> = {
  dakar: 'Région de Dakar',
  thies: 'Région de Thiès',
  'saint louis': 'Région de Saint-Louis',
  diourbel: 'Région de Diourbel',
  louga: 'Région de Louga',
  fatick: 'Région de Fatick',
  kaolack: 'Région de Kaolack',
  kaffrine: 'Région de Kaffrine',
  tambacounda: 'Région de Tambacounda',
  kedougou: 'Région de Kédougou',
  kolda: 'Région de Kolda',
  sedhiou: 'Région de Sédhiou',
  ziguinchor: 'Région de Ziguinchor',
  matam: 'Région de Matam',
};

export function normalizeGeoText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’\-_/.,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function canonicalizeRegion(raw?: string): string {
  if (!raw) return 'Sénégal';
  const cleaned = normalizeGeoText(raw).replace(/^region d[e']?\s*/i, '').trim();
  if (REGION_CANONICAL_MAP[cleaned]) {
    return REGION_CANONICAL_MAP[cleaned];
  }
  for (const [key, val] of Object.entries(REGION_CANONICAL_MAP)) {
    if (cleaned.includes(key)) {
      return val;
    }
  }
  return raw.trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (Math.abs(a.length - b.length) > 3) return 4;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const curr = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}

function computeMatchScore(
  queryNorm: string,
  name: string,
  communeOrDepartment: string,
  region: string,
  aliases: string[] = [],
  baseImportance = 20
): number {
  const nameNorm = normalizeGeoText(name);
  const subNorm = normalizeGeoText(`${communeOrDepartment} ${region}`);
  const queryTokens = queryNorm.split(' ').filter(Boolean);

  let score = baseImportance;

  if (nameNorm === queryNorm) {
    score += 300;
  } else if (nameNorm.startsWith(queryNorm)) {
    score += 220;
  } else if (nameNorm.split(' ').some((w) => w.startsWith(queryNorm))) {
    score += 170;
  } else if (nameNorm.includes(queryNorm)) {
    score += 130;
  } else {
    // Check token-by-token matching & typo tolerance
    let tokenScore = 0;
    for (const token of queryTokens) {
      if (nameNorm.includes(token)) {
        tokenScore += 60;
      } else if (subNorm.includes(token)) {
        tokenScore += 25;
      } else {
        const words = nameNorm.split(' ');
        const minDist = Math.min(...words.map((w) => levenshtein(token, w.slice(0, Math.max(w.length, token.length)))));
        if (minDist <= 1 && token.length >= 3) {
          tokenScore += 45;
        } else if (minDist <= 2 && token.length >= 5) {
          tokenScore += 25;
        }
      }
    }
    if (aliases.some((al) => normalizeGeoText(al).startsWith(queryNorm))) {
      tokenScore += 150;
    }
    score += tokenScore;
  }

  return score;
}

function formatDisplayValue(name: string, communeOrDepartment: string, region: string): string {
  const cleanName = name.trim();
  const normName = normalizeGeoText(cleanName);
  const parts: string[] = [];

  if (
    communeOrDepartment &&
    normalizeGeoText(communeOrDepartment) !== normName &&
    !normalizeGeoText(communeOrDepartment).endsWith(` ${normName}`)
  ) {
    parts.push(communeOrDepartment);
  }
  if (
    region &&
    region !== 'Sénégal' &&
    normalizeGeoText(region).replace(/^region d[e']?\s*/, '') !== normName
  ) {
    parts.push(region);
  }

  return parts.length > 0 ? `${cleanName} (${parts.join(', ')})` : cleanName;
}

function buildFallbackVariant(rawQuery: string): string | null {
  const norm = normalizeGeoText(rawQuery);
  if (norm.length < 3) return null;

  let variant = norm
    .replace(/\bst\b/g, 'saint')
    .replace(/\bker\b/g, 'keur')
    .replace(/\bties\b/g, 'thies');

  if (variant === norm) {
    if (norm.startsWith('c')) {
      variant = `k${norm.slice(1)}`;
    } else if (norm.startsWith('k')) {
      variant = `c${norm.slice(1)}`;
    } else if (norm.includes('ou') && norm.endsWith('o')) {
      variant = `${norm}u`;
    } else if (norm.endsWith('ay')) {
      variant = `${norm}e`;
    }
  }

  return variant !== norm ? variant : null;
}

interface NominatimItem {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  category?: string;
  type?: string;
  addresstype?: string;
  importance?: number;
  address?: {
    road?: string;
    neighbourhood?: string;
    quarter?: string;
    suburb?: string;
    city_district?: string;
    hamlet?: string;
    village?: string;
    town?: string;
    city?: string;
    municipality?: string;
    commune?: string;
    county?: string;
    department?: string;
    state_district?: string;
    state?: string;
    region?: string;
    country_code?: string;
  };
}

function mapOsmTypeLabel(item: NominatimItem): { label: string; rankBoost: number } {
  const t = (item.addresstype || item.type || '').toLowerCase();
  if (t === 'city') return { label: 'Ville', rankBoost: 55 };
  if (t === 'town' || t === 'municipality' || t === 'commune') return { label: 'Commune', rankBoost: 45 };
  if (t === 'administrative' || t === 'county' || t === 'state_district') return { label: 'Circonscription', rankBoost: 40 };
  if (t === 'suburb' || t === 'quarter' || t === 'neighbourhood' || t === 'city_district') {
    return { label: 'Quartier', rankBoost: 38 };
  }
  if (t === 'village') return { label: 'Village', rankBoost: 36 };
  if (t === 'hamlet' || t === 'isolated_dwelling') return { label: 'Hameau', rankBoost: 32 };
  if (t === 'road') return { label: 'Rue / Axe', rankBoost: 20 };
  return { label: 'Lieu-dit', rankBoost: 24 };
}

function parseNominatimItem(item: NominatimItem, queryNorm: string): SenegalLocationResult | null {
  const addr = item.address || {};
  if (addr.country_code && addr.country_code.toLowerCase() !== 'sn') {
    return null;
  }

  const primaryName =
    item.name ||
    addr.neighbourhood ||
    addr.quarter ||
    addr.suburb ||
    addr.village ||
    addr.hamlet ||
    addr.town ||
    addr.city ||
    item.display_name.split(',')[0];

  if (!primaryName) return null;

  const region = canonicalizeRegion(addr.state || addr.region);
  const communeOrDepartment =
    addr.commune ||
    addr.municipality ||
    addr.city_district ||
    addr.department ||
    addr.county ||
    addr.state_district ||
    addr.city ||
    addr.town ||
    '';

  const { label, rankBoost } = mapOsmTypeLabel(item);
  const osmImportance = Math.round((item.importance || 0.1) * 80);

  return {
    id: `osm-${item.place_id}`,
    name: primaryName.trim(),
    communeOrDepartment: communeOrDepartment.trim(),
    region,
    placeType: label,
    displayValue: formatDisplayValue(primaryName, communeOrDepartment, region),
    lat: Number(item.lat),
    lon: Number(item.lon),
    source: 'osm',
    score: computeMatchScore(
      queryNorm,
      primaryName,
      communeOrDepartment,
      region,
      [],
      rankBoost + osmImportance
    ),
  };
}

interface OpenMeteoGeoItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  feature_code?: string;
  country_code?: string;
  population?: number;
  admin1?: string;
  admin2?: string;
  admin3?: string;
}

function mapGeoNamesTypeLabel(featureCode?: string, population?: number): { label: string; rankBoost: number } {
  const fc = (featureCode || '').toUpperCase();
  if (fc === 'PPLC') return { label: 'Capitale nationale', rankBoost: 75 };
  if (fc === 'PPLA') return { label: 'Capitale régionale', rankBoost: 65 };
  if (fc === 'PPLA2' || fc === 'PPLA3') return { label: 'Commune / Chef-lieu', rankBoost: 50 };
  if (fc === 'PPLX') return { label: 'Quartier', rankBoost: 42 };
  if (population && population >= 30000) return { label: 'Ville', rankBoost: 48 };
  if (population && population >= 5000) return { label: 'Commune', rankBoost: 38 };
  return { label: 'Localité / Village', rankBoost: 34 };
}

function parseOpenMeteoItem(item: OpenMeteoGeoItem, queryNorm: string): SenegalLocationResult | null {
  if (item.country_code && item.country_code.toUpperCase() !== 'SN') {
    return null;
  }

  const region = canonicalizeRegion(item.admin1);
  const communeOrDepartment = item.admin3 || item.admin2 || '';
  const { label, rankBoost } = mapGeoNamesTypeLabel(item.feature_code, item.population);
  const popBoost = item.population ? Math.min(40, Math.round(Math.log10(item.population + 1) * 6)) : 0;

  return {
    id: `geo-${item.id}`,
    name: item.name.trim(),
    communeOrDepartment: communeOrDepartment.trim(),
    region,
    placeType: label,
    displayValue: formatDisplayValue(item.name, communeOrDepartment, region),
    lat: item.latitude,
    lon: item.longitude,
    source: 'geonames',
    score: computeMatchScore(
      queryNorm,
      item.name,
      communeOrDepartment,
      region,
      [],
      rankBoost + popBoost
    ),
  };
}

const queryCache = new Map<string, SenegalLocationResult[]>();
const sessionSeenPlaces = new Map<string, SenegalLocationResult>();

function rememberResults(items: SenegalLocationResult[]) {
  for (const item of items) {
    const key = `${normalizeGeoText(item.name)}|${normalizeGeoText(item.region)}`;
    const existing = sessionSeenPlaces.get(key);
    if (!existing || item.source === 'osm') {
      sessionSeenPlaces.set(key, item);
    }
  }
}

export function getInstantSenegalSuggestions(rawQuery: string): SenegalLocationResult[] {
  const queryNorm = normalizeGeoText(rawQuery);
  if (!queryNorm) return [];

  if (queryCache.has(queryNorm)) {
    return queryCache.get(queryNorm)!;
  }

  const results: SenegalLocationResult[] = [];

  for (const entry of SENEGAL_CORE_LOCALITIES) {
    const nameNorm = normalizeGeoText(entry.name);
    const aliasHit = entry.aliases?.some(
      (al) => normalizeGeoText(al).startsWith(queryNorm) || normalizeGeoText(al).includes(queryNorm)
    );
    const subNorm = normalizeGeoText(`${entry.communeOrDepartment} ${entry.region}`);
    const matches =
      nameNorm.startsWith(queryNorm) ||
      nameNorm.split(' ').some((w) => w.startsWith(queryNorm)) ||
      (queryNorm.length >= 3 && (nameNorm.includes(queryNorm) || subNorm.includes(queryNorm))) ||
      aliasHit;

    if (matches) {
      results.push({
        id: `ref-${nameNorm}-${normalizeGeoText(entry.region)}`,
        name: entry.name,
        communeOrDepartment: entry.communeOrDepartment,
        region: entry.region,
        placeType: entry.placeType,
        displayValue: formatDisplayValue(entry.name, entry.communeOrDepartment, entry.region),
        source: 'ref',
        score: computeMatchScore(
          queryNorm,
          entry.name,
          entry.communeOrDepartment,
          entry.region,
          entry.aliases || [],
          entry.importance
        ),
      });
    }
  }

  // Réutiliser aussi les résultats réels déjà chargés pendant la session
  for (const seen of sessionSeenPlaces.values()) {
    const nameNorm = normalizeGeoText(seen.name);
    if (nameNorm.startsWith(queryNorm) || (queryNorm.length >= 3 && nameNorm.includes(queryNorm))) {
      results.push({
        ...seen,
        score: computeMatchScore(
          queryNorm,
          seen.name,
          seen.communeOrDepartment,
          seen.region,
          [],
          seen.source === 'osm' ? 60 : 45
        ),
      });
    }
  }

  return deduplicateAndSort(results).slice(0, 8);
}

function deduplicateAndSort(items: SenegalLocationResult[]): SenegalLocationResult[] {
  const byKey = new Map<string, SenegalLocationResult>();

  for (const item of items) {
    const key = `${normalizeGeoText(item.name)}|${normalizeGeoText(item.region)}`;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, item);
      continue;
    }

    // Garder l'entrée la plus complète (préférer OSM / score le plus élevé)
    const merged: SenegalLocationResult = {
      ...existing,
      communeOrDepartment: existing.communeOrDepartment || item.communeOrDepartment,
      region: existing.region !== 'Sénégal' ? existing.region : item.region,
      lat: existing.lat ?? item.lat,
      lon: existing.lon ?? item.lon,
      score: Math.max(existing.score, item.score),
      source: existing.source === 'osm' || item.source === 'osm' ? 'osm' : existing.source,
    };
    merged.displayValue = formatDisplayValue(
      merged.name,
      merged.communeOrDepartment,
      merged.region
    );
    byKey.set(key, merged);
  }

  return Array.from(byKey.values()).sort((a, b) => b.score - a.score);
}

async function fetchOpenMeteo(
  query: string,
  queryNorm: string,
  signal?: AbortSignal
): Promise<SenegalLocationResult[]> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query
    )}&countryCode=SN&count=12&language=fr&format=json`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: OpenMeteoGeoItem[] };
    if (!Array.isArray(data.results)) return [];
    return data.results
      .map((item) => parseOpenMeteoItem(item, queryNorm))
      .filter((x): x is SenegalLocationResult => Boolean(x));
  } catch {
    return [];
  }
}

async function fetchNominatim(
  query: string,
  queryNorm: string,
  signal?: AbortSignal
): Promise<SenegalLocationResult[]> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&countrycodes=sn&format=jsonv2&addressdetails=1&accept-language=fr&limit=10`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = (await res.json()) as NominatimItem[];
    if (!Array.isArray(data)) return [];
    return data
      .map((item) => parseNominatimItem(item, queryNorm))
      .filter((x): x is SenegalLocationResult => Boolean(x));
  } catch {
    return [];
  }
}

export async function searchSenegalLocations(
  rawQuery: string,
  signal?: AbortSignal
): Promise<SenegalLocationResult[]> {
  const trimmed = rawQuery.trim();
  const queryNorm = normalizeGeoText(trimmed);

  if (!queryNorm) return [];

  if (queryCache.has(queryNorm)) {
    return queryCache.get(queryNorm)!;
  }

  // Pour 1 seule lettre, retourner uniquement les correspondances exactes du référentiel + cache
  if (queryNorm.length < 2) {
    return getInstantSenegalSuggestions(trimmed);
  }

  const instantBase = getInstantSenegalSuggestions(trimmed);

  // Requêtes parallèles sur GeoNames (Open-Meteo) et OpenStreetMap (Nominatim)
  const [geoResults, osmResults] = await Promise.all([
    fetchOpenMeteo(trimmed, queryNorm, signal),
    fetchNominatim(trimmed, queryNorm, signal),
  ]);

  if (signal?.aborted) return [];

  let combined = [...osmResults, ...geoResults, ...instantBase];

  // Si peu de résultats, essayer une variante orthographique (accents, c/k, st->saint, etc.)
  if (combined.length < 2) {
    const variant = buildFallbackVariant(trimmed);
    if (variant) {
      const [varGeo, varOsm] = await Promise.all([
        fetchOpenMeteo(variant, queryNorm, signal),
        fetchNominatim(variant, queryNorm, signal),
      ]);
      if (signal?.aborted) return [];
      combined = [...combined, ...varOsm, ...varGeo];
    }
  }

  const finalResults = deduplicateAndSort(combined).slice(0, 10);
  rememberResults(finalResults);
  queryCache.set(queryNorm, finalResults);
  return finalResults;
}
