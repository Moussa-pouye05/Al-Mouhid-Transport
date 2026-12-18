import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_APP_SETTINGS,
  DEMO_QUOTES_SEED,
  DEMO_TRANSPORTS_SEED,
} from '../data/catalog';
import type {
  AdminTransportRecord,
  AppSettings,
  QuoteRequest,
  QuoteStatus,
  TransportContact,
  TransportPublic,
  TransportStatus,
} from '../types/transport';

function clampStr(value: string, max: number): string {
  return (value || '').trim().slice(0, max);
}

export function formatFrenchDate(isoDate: string): string {
  if (!isoDate) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const months = [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
  ];
  return `${d} ${months[(m - 1) % 12]} ${y}`;
}

export function formatNowFrenchLabel(): string {
  const now = new Date();
  const months = [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.',
  ];
  const day = String(now.getDate()).padStart(2, '0');
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} à ${hours}h${mins}`;
}

export function getTransportStatusLabel(step: 0 | 1 | 2 | 3 | 4): TransportStatus {
  switch (step) {
    case 1:
      return 'Transport confirmé';
    case 2:
      return 'Chargement effectué';
    case 3:
      return 'En cours de transport';
    case 4:
      return 'Livraison effectuée';
    default:
      return 'Transport annulé';
  }
}

export function generateQuoteReference(): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `DEV-2026-${num}`;
}

export function generateTrackingReference(): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return `AMT-2026-${num}`;
}

export const MAX_QUOTE_VIDEO_BYTES = 12 * 1024 * 1024; // 12 Mo max (24 segments de 500 Ko)
const VIDEO_CHUNK_RAW_BYTES = 500_000;
const MAX_VIDEO_CHUNKS = 24;

function uint8ToBase64(bytes: Uint8Array): string {
  const blockSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += blockSize) {
    const slice = bytes.subarray(i, Math.min(i + blockSize, bytes.length));
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(''));
}

function base64ToUint8(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function normalizeVideoMimeType(file: File): string {
  const raw = (file.type || '').trim();
  const baseMime = raw.split(';')[0].trim().toLowerCase();
  if (/^video\/[a-zA-Z0-9.+-]+$/.test(baseMime) && baseMime.length <= 80) {
    return baseMime;
  }
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.mp4') || lowerName.endsWith('.m4v')) return 'video/mp4';
  if (lowerName.endsWith('.mov')) return 'video/quicktime';
  if (lowerName.endsWith('.3gp')) return 'video/3gpp';
  return 'video/webm';
}

async function uploadQuoteVideoChunks(
  quoteId: string,
  file: File,
  onProgress?: (uploaded: number, total: number) => void
): Promise<void> {
  if (file.size <= 0) return;
  if (file.size > MAX_QUOTE_VIDEO_BYTES) {
    throw new Error(
      'La vidéo dépasse la taille maximale autorisée (12 Mo). Enregistrez une vidéo plus courte.'
    );
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const totalChunks = Math.ceil(bytes.length / VIDEO_CHUNK_RAW_BYTES);
  if (totalChunks < 1 || totalChunks > MAX_VIDEO_CHUNKS) {
    throw new Error(
      'La vidéo est trop volumineuse pour être envoyée. Limitez la durée ou la taille à 12 Mo.'
    );
  }

  const mimeType = normalizeVideoMimeType(file);

  for (let index = 0; index < totalChunks; index += 1) {
    const start = index * VIDEO_CHUNK_RAW_BYTES;
    const end = Math.min(start + VIDEO_CHUNK_RAW_BYTES, bytes.length);
    const chunkBase64 = uint8ToBase64(bytes.subarray(start, end));
    const chunkId = `chunk_${String(index).padStart(3, '0')}`;

    try {
      await setDoc(doc(db, 'quotes', quoteId, 'videoChunks', chunkId), {
        index,
        totalChunks,
        mimeType,
        data: chunkBase64,
        createdAt: serverTimestamp(),
      });
      onProgress?.(index + 1, totalChunks);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `quotes/${quoteId}/videoChunks/${chunkId}`);
    }
  }
}

export interface CreateQuoteInput {
  clientName: string;
  countryCode: string;
  phone: string;
  departure: string;
  destinations: string[];
  cargoType: string;
  vehicleCategory?: string;
  preferredDate: string;
  timeSlot: string;
  notes?: string;
  videoFileName?: string;
  videoFile?: File | null;
  onVideoProgress?: (uploaded: number, total: number) => void;
  coordinates?: string;
}

export async function submitPublicQuote(input: CreateQuoteInput): Promise<QuoteRequest> {
  const reference = generateQuoteReference();
  const cleanCountry = /^\+[0-9]{1,5}$/.test(input.countryCode.trim())
    ? input.countryCode.trim()
    : '+221';
  const cleanDestinations = input.destinations
    .map((d) => clampStr(d, 200))
    .filter((d) => d.length >= 2)
    .slice(0, 10);

  if (cleanDestinations.length === 0) {
    throw new Error('Veuillez indiquer au moins une destination valide.');
  }

  const cleanPhone = clampStr(input.phone, 32);
  if (cleanPhone.length < 6) {
    throw new Error('Veuillez saisir un numéro de téléphone valide.');
  }

  if (input.videoFile && input.videoFile.size > MAX_QUOTE_VIDEO_BYTES) {
    throw new Error(
      'La vidéo dépasse la taille maximale autorisée (12 Mo). Enregistrez une vidéo plus courte.'
    );
  }

  const resolvedVideoName = clampStr(
    input.videoFileName || input.videoFile?.name || '',
    180
  );

  const payload = {
    reference,
    clientName: clampStr(input.clientName || 'Client particulier', 120),
    countryCode: cleanCountry,
    phone: cleanPhone,
    departure: clampStr(input.departure, 200),
    destinations: cleanDestinations,
    cargoType: clampStr(input.cargoType, 80),
    vehicleCategory: clampStr(input.vehicleCategory || '', 80),
    preferredDate: clampStr(input.preferredDate || new Date().toISOString().slice(0, 10), 40),
    timeSlot: clampStr(input.timeSlot || 'Flexible dans la journée', 60),
    notes: clampStr(input.notes || '', 1500),
    videoFileName: resolvedVideoName,
    coordinates: clampStr(input.coordinates || '', 64),
    hasPhoto: Boolean(resolvedVideoName.length > 0 || input.videoFile),
    status: 'À contacter' as QuoteStatus,
    trackingRef: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'quotes', reference), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `quotes/${reference}`);
  }

  if (input.videoFile) {
    await uploadQuoteVideoChunks(reference, input.videoFile, input.onVideoProgress);
  }

  const createdQuote: QuoteRequest = {
    id: reference,
    reference: payload.reference,
    clientName: payload.clientName,
    countryCode: payload.countryCode,
    phone: payload.phone,
    departure: payload.departure,
    destinations: payload.destinations,
    cargoType: payload.cargoType,
    vehicleCategory: payload.vehicleCategory,
    preferredDate: payload.preferredDate,
    timeSlot: payload.timeSlot,
    notes: payload.notes,
    videoFileName: payload.videoFileName,
    coordinates: payload.coordinates,
    hasPhoto: payload.hasPhoto,
    status: 'À contacter',
    trackingRef: '',
    createdAtLabel: formatNowFrenchLabel(),
  };

  try {
    sessionStorage.setItem('amt_last_quote_v1', JSON.stringify(createdQuote));
  } catch {
    // ignore sessionStorage error
  }

  // Notification e-mail en arrière-plan (ne bloque jamais la confirmation client)
  void triggerQuoteEmailNotification(createdQuote);

  return createdQuote;
}

async function triggerQuoteEmailNotification(quote: QuoteRequest): Promise<void> {
  if (typeof fetch === 'undefined') return;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? window.setTimeout(() => controller.abort(), 8000) : null;

  try {
    await fetch('/api/notify-quote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      keepalive: true,
      signal: controller?.signal,
      body: JSON.stringify({
        reference: quote.reference,
        clientName: quote.clientName,
        countryCode: quote.countryCode,
        phone: quote.phone,
        departure: quote.departure,
        destinations: quote.destinations,
        cargoType: quote.cargoType,
        vehicleCategory: quote.vehicleCategory,
        preferredDate: quote.preferredDate,
        timeSlot: quote.timeSlot,
        notes: quote.notes,
        hasPhoto: quote.hasPhoto,
        videoFileName: quote.videoFileName,
        coordinates: quote.coordinates,
      }),
    });
  } catch {
    // Ne jamais interrompre le parcours client en cas d'indisponibilité réseau/e-mail
  } finally {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
    }
  }
}

export async function lookupPublicTransport(refRaw: string): Promise<TransportPublic | null> {
  const ref = refRaw.trim().toUpperCase();
  if (!ref || !/^[a-zA-Z0-9_\-]+$/.test(ref) || ref.length > 64) {
    return null;
  }

  try {
    const snap = await getDoc(doc(db, 'transports', ref));
    if (snap.exists()) {
      const data = snap.data();
      return {
        reference: data.reference || ref,
        departure: data.departure,
        destination: data.destination,
        date: data.date,
        timeSlot: data.timeSlot || '',
        cargo: data.cargo,
        vehicle: data.vehicle || '',
        step: data.step,
        status: data.status,
        stepTimes: data.stepTimes || {},
        lastNote: data.lastNote || '',
        updatedAtLabel: data.updatedAtLabel || '',
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `transports/${ref}`);
  }

  // Fallback for seeded demo tracking numbers prior to admin initialization
  const demoMatch = DEMO_TRANSPORTS_SEED.find((t) => t.reference === ref);
  if (demoMatch) {
    const { clientName: _c, phone: _p, quoteId: _q, ...publicData } = demoMatch;
    return publicData;
  }

  return null;
}

function formatTimestampToLabel(ts?: Timestamp): string {
  if (!ts || typeof ts.toDate !== 'function') return '';
  const d = ts.toDate();
  const months = [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.',
  ];
  return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export async function fetchAdminQuotes(): Promise<QuoteRequest[]> {
  try {
    const q = query(collection(db, 'quotes'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        reference: d.reference || docSnap.id,
        clientName: d.clientName || 'Client',
        countryCode: d.countryCode || '+221',
        phone: d.phone || '',
        departure: d.departure || '',
        destinations: Array.isArray(d.destinations) ? d.destinations : [],
        cargoType: d.cargoType || '',
        vehicleCategory: d.vehicleCategory || '',
        preferredDate: d.preferredDate || '',
        timeSlot: d.timeSlot || '',
        notes: d.notes || '',
        videoFileName: d.videoFileName || '',
        coordinates: d.coordinates || '',
        hasPhoto: Boolean(d.hasPhoto),
        status: (d.status as QuoteStatus) || 'À contacter',
        trackingRef: d.trackingRef || '',
        createdAtLabel: formatTimestampToLabel(d.createdAt as Timestamp | undefined),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'quotes');
  }
}

export async function fetchAdminQuoteById(quoteId: string): Promise<QuoteRequest | null> {
  try {
    const snap = await getDoc(doc(db, 'quotes', quoteId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      id: snap.id,
      reference: d.reference || snap.id,
      clientName: d.clientName || 'Client',
      countryCode: d.countryCode || '+221',
      phone: d.phone || '',
      departure: d.departure || '',
      destinations: Array.isArray(d.destinations) ? d.destinations : [],
      cargoType: d.cargoType || '',
      vehicleCategory: d.vehicleCategory || '',
      preferredDate: d.preferredDate || '',
      timeSlot: d.timeSlot || '',
      notes: d.notes || '',
      videoFileName: d.videoFileName || '',
      coordinates: d.coordinates || '',
      hasPhoto: Boolean(d.hasPhoto),
      status: (d.status as QuoteStatus) || 'À contacter',
      trackingRef: d.trackingRef || '',
      createdAtLabel: formatTimestampToLabel(d.createdAt as Timestamp | undefined),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `quotes/${quoteId}`);
  }
}

export interface QuoteVideoMedia {
  blobUrl: string;
  mimeType: string;
  sizeBytes: number;
}

export async function fetchAdminQuoteVideo(quoteId: string): Promise<QuoteVideoMedia | null> {
  try {
    const q = query(
      collection(db, 'quotes', quoteId, 'videoChunks'),
      orderBy('index', 'asc'),
      limit(MAX_VIDEO_CHUNKS)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;

    const parts: Uint8Array<ArrayBuffer>[] = [];
    let mimeType = 'video/webm';
    let sizeBytes = 0;

    snap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      if (typeof d.mimeType === 'string' && d.mimeType.startsWith('video/')) {
        mimeType = d.mimeType;
      }
      if (typeof d.data === 'string' && d.data.length > 0) {
        const bytes = base64ToUint8(d.data);
        sizeBytes += bytes.byteLength;
        parts.push(bytes);
      }
    });

    if (parts.length === 0) return null;

    const blob = new Blob(parts, { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    return {
      blobUrl,
      mimeType,
      sizeBytes,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `quotes/${quoteId}/videoChunks`);
  }
}

export async function fetchAdminTransports(): Promise<AdminTransportRecord[]> {
  try {
    const [transportsSnap, contactsSnap] = await Promise.all([
      getDocs(query(collection(db, 'transports'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'transportContacts'), limit(100))),
    ]);

    const contactMap = new Map<string, TransportContact>();
    contactsSnap.docs.forEach((docSnap) => {
      const c = docSnap.data();
      contactMap.set(docSnap.id, {
        reference: c.reference || docSnap.id,
        clientName: c.clientName || 'Client',
        phone: c.phone || '',
        quoteId: c.quoteId || '',
      });
    });

    return transportsSnap.docs.map((docSnap) => {
      const d = docSnap.data();
      const contact = contactMap.get(docSnap.id);
      return {
        reference: d.reference || docSnap.id,
        departure: d.departure || '',
        destination: d.destination || '',
        date: d.date || '',
        timeSlot: d.timeSlot || '',
        cargo: d.cargo || '',
        vehicle: d.vehicle || '',
        step: (d.step ?? 1) as 0 | 1 | 2 | 3 | 4,
        status: (d.status as TransportStatus) || 'Transport confirmé',
        stepTimes: d.stepTimes || {},
        lastNote: d.lastNote || '',
        updatedAtLabel: d.updatedAtLabel || '',
        clientName: contact?.clientName || 'Client confirmé',
        phone: contact?.phone || '',
        quoteId: contact?.quoteId || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'transports');
  }
}

export async function fetchAdminTransportByRef(ref: string): Promise<AdminTransportRecord | null> {
  try {
    const [tSnap, cSnap] = await Promise.all([
      getDoc(doc(db, 'transports', ref)),
      getDoc(doc(db, 'transportContacts', ref)),
    ]);
    if (!tSnap.exists()) return null;
    const d = tSnap.data();
    const c = cSnap.exists() ? cSnap.data() : {};
    return {
      reference: d.reference || tSnap.id,
      departure: d.departure || '',
      destination: d.destination || '',
      date: d.date || '',
      timeSlot: d.timeSlot || '',
      cargo: d.cargo || '',
      vehicle: d.vehicle || '',
      step: (d.step ?? 1) as 0 | 1 | 2 | 3 | 4,
      status: (d.status as TransportStatus) || 'Transport confirmé',
      stepTimes: d.stepTimes || {},
      lastNote: d.lastNote || '',
      updatedAtLabel: d.updatedAtLabel || '',
      clientName: c.clientName || 'Client confirmé',
      phone: c.phone || '',
      quoteId: c.quoteId || '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `transports/${ref}`);
  }
}

export async function updateAdminQuoteStatus(
  quoteId: string,
  status: QuoteStatus,
  vehicleCategory?: string
): Promise<void> {
  try {
    const updatePayload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (status === 'Annulé') {
      updatePayload.trackingRef = '';
    }
    if (vehicleCategory !== undefined) {
      updatePayload.vehicleCategory = clampStr(vehicleCategory, 80);
    }
    await updateDoc(doc(db, 'quotes', quoteId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `quotes/${quoteId}`);
  }
}

export async function acceptQuoteAndCreateTransport(
  quote: QuoteRequest,
  assignedVehicle?: string
): Promise<string> {
  const trackingRef = generateTrackingReference();
  const nowLabel = formatNowFrenchLabel();
  const vehicle = clampStr(assignedVehicle || quote.vehicleCategory || 'Fourgon utilitaire de 5 mètres', 80);
  const fullPhone = clampStr(
    quote.phone.startsWith('+') ? quote.phone : `${quote.countryCode} ${quote.phone}`,
    32
  );

  const batch = writeBatch(db);

  batch.update(doc(db, 'quotes', quote.id), {
    status: 'Accepté',
    trackingRef,
    vehicleCategory: vehicle,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'transports', trackingRef), {
    reference: trackingRef,
    departure: clampStr(quote.departure.split(' (')[0], 160),
    destination: clampStr(quote.destinations.join(' → '), 200),
    date: clampStr(formatFrenchDate(quote.preferredDate), 60),
    timeSlot: clampStr(quote.timeSlot, 60),
    cargo: clampStr(quote.cargoType, 120),
    vehicle,
    step: 1,
    status: 'Transport confirmé',
    stepTimes: {
      '1': nowLabel,
    },
    lastNote: 'Devis accepté — Numéro de suivi généré pour WhatsApp',
    updatedAtLabel: nowLabel,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'transportContacts', trackingRef), {
    reference: trackingRef,
    clientName: clampStr(quote.clientName, 120),
    phone: fullPhone,
    quoteId: clampStr(quote.reference, 64),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return trackingRef;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `quotes/${quote.id}`);
  }
}

export async function updateAdminTransportStep(
  transport: AdminTransportRecord,
  nextStep: 0 | 1 | 2 | 3 | 4,
  note?: string
): Promise<AdminTransportRecord> {
  const nowLabel = formatNowFrenchLabel();
  const nextStatus = getTransportStatusLabel(nextStep);
  const nextStepTimes: Partial<Record<'1' | '2' | '3' | '4', string>> = {
    ...transport.stepTimes,
  };
  if (nextStep > 0) {
    const key = String(nextStep) as '1' | '2' | '3' | '4';
    nextStepTimes[key] = nowLabel;
  }

  const nextNote = clampStr(note !== undefined && note.trim() ? note : transport.lastNote, 500);

  try {
    await updateDoc(doc(db, 'transports', transport.reference), {
      step: nextStep,
      status: nextStatus,
      stepTimes: nextStepTimes,
      lastNote: nextNote,
      updatedAtLabel: nowLabel,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `transports/${transport.reference}`);
  }

  return {
    ...transport,
    step: nextStep,
    status: nextStatus,
    stepTimes: nextStepTimes,
    lastNote: nextNote,
    updatedAtLabel: nowLabel,
  };
}

export async function createManualDemoTransport(): Promise<AdminTransportRecord> {
  const trackingRef = generateTrackingReference();
  const nowLabel = formatNowFrenchLabel();
  const batch = writeBatch(db);

  batch.set(doc(db, 'transports', trackingRef), {
    reference: trackingRef,
    departure: 'Dakar',
    destination: 'Saint-Louis',
    date: '15 décembre 2026',
    timeSlot: '09h00 - 12h00',
    cargo: 'Marchandises',
    vehicle: 'Fourgon utilitaire de 5 mètres',
    step: 1,
    status: 'Transport confirmé',
    stepTimes: {
      '1': nowLabel,
    },
    lastNote: 'Transport confirmé par administration',
    updatedAtLabel: nowLabel,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'transportContacts', trackingRef), {
    reference: trackingRef,
    clientName: 'Nouveau Client',
    phone: '+221 77 111 01 68',
    quoteId: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `transports/${trackingRef}`);
  }

  return {
    reference: trackingRef,
    departure: 'Dakar',
    destination: 'Saint-Louis',
    date: '15 décembre 2026',
    timeSlot: '09h00 - 12h00',
    cargo: 'Marchandises',
    vehicle: 'Fourgon utilitaire de 5 mètres',
    step: 1,
    status: 'Transport confirmé',
    stepTimes: { '1': nowLabel },
    lastNote: 'Transport confirmé par administration',
    updatedAtLabel: nowLabel,
    clientName: 'Nouveau Client',
    phone: '+221 77 111 01 68',
    quoteId: '',
  };
}

export async function checkSeedState(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'seedState'));
    return snap.exists() && Boolean(snap.data()?.seeded);
  } catch {
    return false;
  }
}

export async function seedInitialDemoDataset(): Promise<void> {
  const alreadySeeded = await checkSeedState();
  if (alreadySeeded) return;

  const batch = writeBatch(db);

  DEMO_QUOTES_SEED.forEach((q) => {
    batch.set(doc(db, 'quotes', q.id), {
      reference: q.reference,
      clientName: q.clientName,
      countryCode: q.countryCode,
      phone: q.phone,
      departure: q.departure,
      destinations: q.destinations,
      cargoType: q.cargoType,
      vehicleCategory: q.vehicleCategory,
      preferredDate: q.preferredDate,
      timeSlot: q.timeSlot,
      notes: q.notes,
      videoFileName: q.videoFileName,
      coordinates: q.coordinates,
      hasPhoto: q.hasPhoto,
      status: q.status,
      trackingRef: q.trackingRef,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  DEMO_TRANSPORTS_SEED.forEach((t) => {
    batch.set(doc(db, 'transports', t.reference), {
      reference: t.reference,
      departure: t.departure,
      destination: t.destination,
      date: t.date,
      timeSlot: t.timeSlot,
      cargo: t.cargo,
      vehicle: t.vehicle,
      step: t.step,
      status: t.status,
      stepTimes: t.stepTimes,
      lastNote: t.lastNote,
      updatedAtLabel: t.updatedAtLabel,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'transportContacts', t.reference), {
      reference: t.reference,
      clientName: t.clientName,
      phone: t.phone,
      quoteId: t.quoteId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  batch.set(doc(db, 'settings', 'seedState'), {
    seeded: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/seedState');
  }
}

export async function fetchAppSettings(): Promise<AppSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'appConfig'));
    if (!snap.exists()) return DEFAULT_APP_SETTINGS;
    const d = snap.data();
    return {
      companyPhone: d.companyPhone || DEFAULT_APP_SETTINGS.companyPhone,
      whatsappNumber: d.whatsappNumber || DEFAULT_APP_SETTINGS.whatsappNumber,
      contactEmail: d.contactEmail || DEFAULT_APP_SETTINGS.contactEmail,
      confirmTemplate: d.confirmTemplate || DEFAULT_APP_SETTINGS.confirmTemplate,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/appConfig');
  }
}

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  try {
    await setDoc(
      doc(db, 'settings', 'appConfig'),
      {
        companyPhone: clampStr(settings.companyPhone, 32),
        whatsappNumber: clampStr(settings.whatsappNumber, 32),
        contactEmail: clampStr(settings.contactEmail, 160),
        confirmTemplate: clampStr(settings.confirmTemplate, 800),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/appConfig');
  }
}
