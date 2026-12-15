export type QuoteStatus = 'À contacter' | 'Devis envoyé' | 'Accepté' | 'Annulé';

export type TransportStatus =
  | 'Transport confirmé'
  | 'Chargement effectué'
  | 'En cours de transport'
  | 'Livraison effectuée'
  | 'Transport annulé';

export interface QuoteRequest {
  id: string;
  reference: string;
  clientName: string;
  countryCode: string;
  phone: string;
  departure: string;
  destinations: string[];
  cargoType: string;
  vehicleCategory: string;
  preferredDate: string;
  timeSlot: string;
  notes: string;
  videoFileName: string;
  coordinates: string;
  hasPhoto: boolean;
  status: QuoteStatus;
  trackingRef: string;
  createdAtLabel?: string;
}

export interface TransportPublic {
  reference: string;
  departure: string;
  destination: string;
  date: string;
  timeSlot: string;
  cargo: string;
  vehicle: string;
  step: 0 | 1 | 2 | 3 | 4;
  status: TransportStatus;
  stepTimes: Partial<Record<'1' | '2' | '3' | '4', string>>;
  lastNote: string;
  updatedAtLabel: string;
}

export interface TransportContact {
  reference: string;
  clientName: string;
  phone: string;
  quoteId: string;
}

export interface AdminTransportRecord extends TransportPublic {
  clientName: string;
  phone: string;
  quoteId: string;
}

export interface AppSettings {
  companyPhone: string;
  whatsappNumber: string;
  contactEmail: string;
  confirmTemplate: string;
  seeded?: boolean;
}

export type AppRoute =
  | { page: 'accueil' }
  | { page: 'devis'; preselectedVehicle?: string }
  | { page: 'devis-confirmation' }
  | { page: 'suivi'; reference?: string }
  | { page: 'not-found' }
  | { page: 'admin-dashboard' }
  | { page: 'admin-devis' }
  | { page: 'admin-devis-detail'; quoteId: string }
  | { page: 'admin-suivi' }
  | { page: 'admin-suivi-detail'; reference: string }
  | { page: 'admin-parametres' };
