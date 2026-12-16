import type { AdminTransportRecord, AppSettings, QuoteRequest } from '../types/transport';

export const BRAND_CONTACT = {
  phoneDisplay: '77 111 01 68',
  phoneFull: '+221 77 111 01 68',
  phoneHref: 'tel:+221771110168',
  whatsappHref: 'https://wa.me/221771110168',
  email: 'modoupouye0168@gmail.com',
};

export const HERO_VIDEO_SRC =
  '/assets/aistudio/gemini_generated_video_25508c98_b4387a8b.mp4';

export const IMAGES = {
  heroFleet: '/assets/images/flotte-al-mouhid-transport-senegal.webp',
  heroVideoPoster: '/assets/images/hero-transport-video-poster.webp',
  van3m: '/assets/images/fourgon-utilitaire-3m-dakar.webp',
  van7m: '/assets/images/fourgon-utilitaire-7m-demenagement-senegal.webp',
  truck10m: '/assets/images/camion-10m-transport-marchandises-senegal.webp',
  truckLarge: '/assets/images/camion-grand-format-fret-senegal.webp',
  packagingTeam: '/assets/images/service-emballage-protection-meubles-dakar.webp',
};

export interface VehicleCategory {
  id: string;
  name: string;
  dimensionTag: string;
  description: string;
  image: string;
  imageAlt: string;
  imageMode: 'contain' | 'cover';
}

export const FLEET_VEHICLES: VehicleCategory[] = [
  {
    id: 'van-3m',
    name: 'Fourgon utilitaire de 3 mètres',
    dimensionTag: '3 m · Colis, bagages & petits volumes',
    description:
      'Idéal pour le taxi bagage à Dakar, le transport de colis volumineux, les meubles et les livraisons rapides de marchandises.',
    image: IMAGES.van3m,
    imageAlt:
      'Fourgon utilitaire de 3 mètres AL MOUHID TRANSPORT pour taxi bagage et livraison de colis à Dakar',
    imageMode: 'contain',
  },
  {
    id: 'van-7m',
    name: 'Fourgon utilitaire de 7 mètres',
    dimensionTag: '7 m · Déménagements & volumes moyens',
    description:
      'Adapté aux déménagements à Dakar et vers les régions, au transport de meubles et aux marchandises encombrantes.',
    image: IMAGES.van7m,
    imageAlt:
      'Fourgon utilitaire de 7 mètres AL MOUHID TRANSPORT pour déménagement et transport de meubles au Sénégal',
    imageMode: 'cover',
  },
  {
    id: 'truck-10m',
    name: 'Camion de 10 mètres',
    dimensionTag: '10 m · Logistique & gros volumes',
    description:
      'Une solution adaptée au transport de marchandises volumineuses, aux déménagements complets et aux opérations logistiques au Sénégal.',
    image: IMAGES.truck10m,
    imageAlt:
      'Camion de 10 mètres AL MOUHID TRANSPORT pour le transport de marchandises et matériel au Sénégal',
    imageMode: 'contain',
  },
  {
    id: 'truck-large',
    name: 'Camion grand format',
    dimensionTag: 'Grand format · Fret national',
    description:
      'Conçu pour le transport de marchandises en grande quantité, les équipements lourds et les chargements inter-régions.',
    image: IMAGES.truckLarge,
    imageAlt:
      'Camion grand format AL MOUHID TRANSPORT pour le transport national de marchandises au Sénégal',
    imageMode: 'contain',
  },
];

export interface ServicePillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
}

export const SEO_SERVICES: ServicePillar[] = [
  {
    id: 'bagages',
    title: 'Transport de bagages & taxi bagage',
    subtitle: 'Dakar & liaisons nationales',
    description:
      'Acheminement rapide et sécurisé de vos valises, colis volumineux et effets personnels à Dakar (Pikine, Guédiawaye, Rufisque) et partout au Sénégal.',
  },
  {
    id: 'demenagement',
    title: 'Déménagement & transport de meubles',
    subtitle: 'Particuliers et entreprises',
    description:
      'Un service de déménagement fiable à Dakar et vers les autres régions : prise en charge de vos meubles, appareils électroménagers et cartons avec manipulation soignée.',
  },
  {
    id: 'marchandises',
    title: 'Transport et livraison de marchandises',
    subtitle: 'Professionnels & commerçants',
    description:
      'Livraison de marchandises, transport de matériel et d’équipements avec des véhicules de 3 m à grand format adaptés à chaque volume.',
  },
  {
    id: 'emballage',
    title: "Service d'emballage & protection",
    subtitle: 'Préparation avant transport',
    description:
      'Protection renforcée de vos meubles, objets fragiles et équipements avant le chargement pour garantir un transport avec emballage en toute sérénité au Sénégal.',
  },
];

export interface FaqEntry {
  question: string;
  answer: string;
}

export const SEO_FAQ_ITEMS: FaqEntry[] = [
  {
    question: 'Comment demander un devis de transport ?',
    answer:
      'Cliquez sur « Demander un devis » sur notre site, renseignez votre numéro de téléphone, le lieu de départ, la ou les destinations, le type de chargement ainsi que la date et le créneau souhaités. Vous pouvez aussi joindre une vidéo ou partager votre position pour obtenir une réponse rapide par téléphone ou WhatsApp.',
  },
  {
    question: 'Quels types de biens transportez-vous ?',
    answer:
      'Nous assurons le transport de bagages et colis volumineux (taxi bagage), les déménagements complets, le transport de meubles, de cartons, de marchandises commerciales, de matériel et d’équipements professionnels.',
  },
  {
    question: 'Quels véhicules sont disponibles ?',
    answer:
      'Notre flotte comprend quatre catégories adaptées à vos volumes : le fourgon utilitaire de 3 mètres, le fourgon utilitaire de 7 mètres, le camion de 10 mètres et le camion grand format.',
  },
  {
    question: 'Al Mouhid Transport intervient-il en dehors de Dakar ?',
    answer:
      'Oui. Au-delà de Dakar, Pikine, Guédiawaye et Rufisque, nous intervenons dans l’ensemble des 14 régions du Sénégal : Thiès, Mbour, Touba, Saint-Louis, Kaolack, Diourbel, Louga, Fatick, Kaffrine, Tambacounda, Ziguinchor, Kolda, Sédhiou, Matam et Kédougou, y compris les communes et localités rurales.',
  },
  {
    question: 'Comment est calculé le prix du transport ?',
    answer:
      'Le tarif est établi sur devis personnalisé en fonction du trajet (départ et destination), du volume et de la nature du chargement, du véhicule nécessaire, de l’accessibilité et des options éventuelles comme le service d’emballage.',
  },
  {
    question: 'Proposez-vous des services d’emballage ?',
    answer:
      'Oui, Al Mouhid Transport propose un service d’emballage et de protection des meubles, cartons, appareils et équipements avant le chargement afin de préserver vos biens tout au long du trajet.',
  },
  {
    question: 'Comment suivre mon transport ?',
    answer:
      'Une fois votre transport confirmé, un numéro de suivi (format AMT-AAAA-XXXXX) vous est transmis par WhatsApp. Saisissez-le sur la page « Suivre mon transport » pour consulter chaque étape en temps réel : confirmé, chargement effectué, en cours de transport et livraison effectuée.',
  },
  {
    question: 'Comment contacter le service client ?',
    answer:
      'Vous pouvez joindre notre équipe directement par téléphone au +221 77 111 01 68, par WhatsApp via le bouton dédié sur le site, ou par e-mail à modoupouye0168@gmail.com.',
  },
];

export interface SenegalLocality {
  name: string;
  region: string;
  lat: number;
  lng: number;
  isHub?: boolean;
  isDakarMetro?: boolean;
  summary: string;
}

export const SENEGAL_MAP_LOCALITIES: SenegalLocality[] = [
  {
    name: 'Dakar',
    region: 'Région de Dakar',
    lat: 14.7167,
    lng: -17.4677,
    isHub: true,
    isDakarMetro: true,
    summary:
      'Point de départ principal d’Al Mouhid Transport. Prise en charge à Dakar et départs vers les autres régions du Sénégal sur demande.',
  },
  {
    name: 'Pikine',
    region: 'Région de Dakar',
    lat: 14.7549,
    lng: -17.3907,
    isDakarMetro: true,
    summary:
      'Agglomération de Dakar. Interventions pour transport de bagages, déménagement et marchandises sur demande.',
  },
  {
    name: 'Guédiawaye',
    region: 'Région de Dakar',
    lat: 14.7761,
    lng: -17.3956,
    isDakarMetro: true,
    summary:
      'Agglomération de Dakar. Prise en charge de bagages, meubles et livraisons au départ ou à destination de Guédiawaye.',
  },
  {
    name: 'Rufisque',
    region: 'Région de Dakar',
    lat: 14.7158,
    lng: -17.2733,
    isDakarMetro: true,
    summary:
      'Département de Rufisque. Interventions pour déménagements, colis volumineux et liaisons interrégionales.',
  },
  {
    name: 'Thiès',
    region: 'Région de Thiès',
    lat: 14.791,
    lng: -16.9359,
    summary:
      'Transport de bagages, déménagement et livraison de marchandises au départ de Dakar ou de Thiès, selon les demandes.',
  },
  {
    name: 'Saint-Louis',
    region: 'Région de Saint-Louis',
    lat: 16.0179,
    lng: -16.4896,
    summary:
      'Liaisons routières depuis Dakar vers Saint-Louis et le nord du Sénégal pour vos bagages, meubles et marchandises.',
  },
  {
    name: 'Louga',
    region: 'Région de Louga',
    lat: 15.6144,
    lng: -16.2286,
    summary:
      'Interventions sur demande pour le transport de biens, bagages et marchandises entre Dakar et la région de Louga.',
  },
  {
    name: 'Diourbel',
    region: 'Région de Diourbel',
    lat: 14.655,
    lng: -16.2314,
    summary:
      'Transport de biens, déménagement et livraisons vers Diourbel, Touba et les localités environnantes sur demande.',
  },
  {
    name: 'Kaolack',
    region: 'Région de Kaolack',
    lat: 14.1652,
    lng: -16.0758,
    summary:
      'Desserte de Kaolack et du bassin arachidier pour vos transports de marchandises, déménagements et bagages.',
  },
  {
    name: 'Fatick',
    region: 'Région de Fatick',
    lat: 14.339,
    lng: -16.4111,
    summary:
      'Transport de bagages, équipements et déménagements à destination de Fatick et sa région, sur demande.',
  },
  {
    name: 'Kaffrine',
    region: 'Région de Kaffrine',
    lat: 14.1059,
    lng: -15.5508,
    summary:
      'Acheminement de marchandises, matériel et bagages vers Kaffrine depuis Dakar, sur devis.',
  },
  {
    name: 'Tambacounda',
    region: 'Région de Tambacounda',
    lat: 13.7707,
    lng: -13.6673,
    summary:
      'Transport longue distance de marchandises, déménagements et biens vers Tambacounda et le Sénégal oriental.',
  },
  {
    name: 'Kolda',
    region: 'Région de Kolda',
    lat: 12.8839,
    lng: -14.9413,
    summary:
      'Transport sécurisé de bagages, mobilier et marchandises à destination de Kolda et de la Haute-Casamance.',
  },
  {
    name: 'Ziguinchor',
    region: 'Région de Ziguinchor',
    lat: 12.5681,
    lng: -16.2719,
    summary:
      'Déménagements, transport de bagages et livraison de marchandises vers Ziguinchor et la Casamance sur demande.',
  },
  {
    name: 'Sédhiou',
    region: 'Région de Sédhiou',
    lat: 12.7081,
    lng: -15.5569,
    summary:
      'Transport de biens, colis volumineux et marchandises vers Sédhiou, organisé au départ de Dakar sur demande.',
  },
  {
    name: 'Kédougou',
    region: 'Région de Kédougou',
    lat: 12.5556,
    lng: -12.1808,
    summary:
      'Transport d’équipements, marchandises et biens personnels vers Kédougou et le sud-est du Sénégal, sur devis.',
  },
  {
    name: 'Matam',
    region: 'Région de Matam',
    lat: 15.6559,
    lng: -13.2554,
    summary:
      'Transport de bagages, matériel et marchandises vers Matam et la vallée du fleuve Sénégal, sur demande.',
  },
];

export const COVERAGE_CITIES = [
  { name: 'Dakar', region: 'Point de départ principal', lat: 14.7167, lng: -17.4677 },
  { name: 'Thiès', region: 'Région de Thiès', lat: 14.791, lng: -16.9359 },
  { name: 'Saint-Louis', region: 'Région de Saint-Louis', lat: 16.0179, lng: -16.4896 },
  { name: 'Kaolack', region: 'Région de Kaolack', lat: 14.1652, lng: -16.0758 },
  { name: 'Tambacounda', region: 'Région de Tambacounda', lat: 13.7707, lng: -13.6673 },
  { name: 'Ziguinchor', region: 'Région de Ziguinchor', lat: 12.5681, lng: -16.2719 },
];

export const DEMO_QUOTES_SEED: QuoteRequest[] = [
  {
    id: 'DEV-2026-0041',
    reference: 'DEV-2026-0041',
    clientName: 'Ibrahima Sène',
    countryCode: '+221',
    phone: '77 412 88 90',
    departure: 'Dakar (Parcelles Assainies)',
    destinations: ['Touba'],
    cargoType: 'Marchandises',
    vehicleCategory: 'Fourgon utilitaire de 7 mètres',
    preferredDate: '2026-12-14',
    timeSlot: 'Matin (08h - 12h)',
    notes: "Service d'emballage souhaité pour 12 cartons fragiles. Accès camion possible devant l'immeuble.",
    videoFileName: 'chargement_cartons_touba.mp4',
    coordinates: '14.76450, -17.44120',
    hasPhoto: true,
    status: 'À contacter',
    trackingRef: '',
    createdAtLabel: '10 déc. 2026',
  },
  {
    id: 'DEV-2026-0040',
    reference: 'DEV-2026-0040',
    clientName: 'Mariama Gueye',
    countryCode: '+221',
    phone: '76 530 14 22',
    departure: 'Rufisque',
    destinations: ['Thiès'],
    cargoType: 'Déménagement',
    vehicleCategory: 'Fourgon utilitaire de 7 mètres',
    preferredDate: '2026-12-15',
    timeSlot: 'Matin (08h - 12h)',
    notes: 'Appartement 3 pièces au 2e étage, emballage complet demandé.',
    videoFileName: 'appartement_rufisque.mp4',
    coordinates: '',
    hasPhoto: true,
    status: 'À contacter',
    trackingRef: '',
    createdAtLabel: '10 déc. 2026',
  },
  {
    id: 'DEV-2026-0039',
    reference: 'DEV-2026-0039',
    clientName: 'Teranga Logistique',
    countryCode: '+221',
    phone: '77 819 05 40',
    departure: 'Dakar (Port)',
    destinations: ['Kaolack'],
    cargoType: 'Matériel',
    vehicleCategory: 'Camion de 10 mètres',
    preferredDate: '2026-12-16',
    timeSlot: 'Matin (08h - 12h)',
    notes: '6 palettes de matériel industriel. Tarif envoyé par WhatsApp.',
    videoFileName: '',
    coordinates: '',
    hasPhoto: false,
    status: 'Devis envoyé',
    trackingRef: '',
    createdAtLabel: '09 déc. 2026',
  },
  {
    id: 'DEV-2026-0038',
    reference: 'DEV-2026-0038',
    clientName: 'Abdoulaye Ba',
    countryCode: '+221',
    phone: '78 220 33 11',
    departure: 'Dakar (Plateau)',
    destinations: ['Mbour'],
    cargoType: 'Meubles',
    vehicleCategory: 'Fourgon utilitaire de 3 mètres',
    preferredDate: '2026-12-17',
    timeSlot: 'Après-midi (12h - 16h)',
    notes: 'Mobilier de bureau à protéger sous film.',
    videoFileName: 'bureaux_plateau.mp4',
    coordinates: '',
    hasPhoto: true,
    status: 'Devis envoyé',
    trackingRef: '',
    createdAtLabel: '09 déc. 2026',
  },
  {
    id: 'DEV-2026-0037',
    reference: 'DEV-2026-0037',
    clientName: 'Aïssatou Diallo',
    countryCode: '+221',
    phone: '77 000 01 26',
    departure: 'Dakar (Plateau)',
    destinations: ['Ziguinchor'],
    cargoType: 'Marchandises',
    vehicleCategory: 'Camion de 10 mètres',
    preferredDate: '2026-12-12',
    timeSlot: 'Matin (08h - 12h)',
    notes: 'Validé avec la cliente.',
    videoFileName: '',
    coordinates: '',
    hasPhoto: false,
    status: 'Accepté',
    trackingRef: 'AMT-2026-00126',
    createdAtLabel: '08 déc. 2026',
  },
];

export const DEMO_TRANSPORTS_SEED: AdminTransportRecord[] = [
  {
    reference: 'AMT-2026-00125',
    clientName: 'Mamadou Ndiaye',
    phone: '+221 77 000 01 25',
    quoteId: 'DEV-2026-0035',
    departure: 'Dakar',
    destination: 'Saint-Louis',
    date: '10 décembre 2026',
    timeSlot: '08h00 - 12h00',
    cargo: 'Marchandises & palettes',
    vehicle: 'Camion de 10 mètres',
    step: 3,
    status: 'En cours de transport',
    stepTimes: {
      '1': '09 déc. 2026 à 16h20',
      '2': '10 déc. 2026 à 08h45',
      '3': '10 déc. 2026 à 11h15',
    },
    lastNote: 'Véhicule passé au péage de Thiès, progression nominale.',
    updatedAtLabel: '10 déc. 2026 à 11h15',
  },
  {
    reference: 'AMT-2026-00126',
    clientName: 'Aïssatou Diallo',
    phone: '+221 77 000 01 26',
    quoteId: 'DEV-2026-0037',
    departure: 'Dakar',
    destination: 'Ziguinchor',
    date: '12 décembre 2026',
    timeSlot: '07h30 - 10h00',
    cargo: 'Marchandises commerciales',
    vehicle: 'Camion de 10 mètres',
    step: 1,
    status: 'Transport confirmé',
    stepTimes: {
      '1': '10 déc. 2026 à 09h40',
    },
    lastNote: 'Réservation validée, équipe affectée.',
    updatedAtLabel: '10 déc. 2026 à 09h40',
  },
  {
    reference: 'AMT-2026-00124',
    clientName: 'Cheikh Mbaye',
    phone: '+221 77 000 01 24',
    quoteId: 'DEV-2026-0034',
    departure: 'Dakar',
    destination: 'Kaolack',
    date: '10 décembre 2026',
    timeSlot: '09h00 - 13h00',
    cargo: 'Matériel & équipements',
    vehicle: 'Fourgon utilitaire de 7 mètres',
    step: 2,
    status: 'Chargement effectué',
    stepTimes: {
      '1': '09 déc. 2026 à 14h10',
      '2': '10 déc. 2026 à 10h05',
    },
    lastNote: 'Biens arrimés et filmés au dépôt.',
    updatedAtLabel: '10 déc. 2026 à 10h05',
  },
  {
    reference: 'AMT-2026-00098',
    clientName: 'Fatou Sarr',
    phone: '+221 77 000 00 98',
    quoteId: 'DEV-2026-0029',
    departure: 'Dakar',
    destination: 'Thiès',
    date: '08 décembre 2026',
    timeSlot: '10h00 - 14h00',
    cargo: 'Colis & meubles',
    vehicle: 'Fourgon utilitaire de 7 mètres',
    step: 4,
    status: 'Livraison effectuée',
    stepTimes: {
      '1': '07 déc. 2026 à 11h00',
      '2': '08 déc. 2026 à 10h15',
      '3': '08 déc. 2026 à 12h40',
      '4': '08 déc. 2026 à 16h30',
    },
    lastNote: 'Remise effectuée et signée au destinataire.',
    updatedAtLabel: '08 déc. 2026 à 16h30',
  },
  {
    reference: 'AMT-2026-00110',
    clientName: 'Ousmane Fall',
    phone: '+221 77 000 01 10',
    quoteId: 'DEV-2026-0031',
    departure: 'Dakar',
    destination: 'Mbour',
    date: '09 décembre 2026',
    timeSlot: '14h00 - 17h00',
    cargo: 'Cartons & effets personnels',
    vehicle: 'Fourgon utilitaire de 3 mètres',
    step: 0,
    status: 'Transport annulé',
    stepTimes: {
      '1': '08 déc. 2026 à 17h00',
    },
    lastNote: 'Annulé à la demande du client.',
    updatedAtLabel: '09 déc. 2026 à 10h00',
  },
];

export const DEFAULT_APP_SETTINGS: AppSettings = {
  companyPhone: '+221 77 111 01 68',
  whatsappNumber: '221771110168',
  contactEmail: 'modoupouye0168@gmail.com',
  confirmTemplate:
    'Bonjour {client}, votre transport AL MOUHID TRANSPORT est confirmé. Votre numéro de suivi : {ref}. Suivez votre trajet ici : {url}',
};
