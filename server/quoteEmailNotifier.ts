import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENT_EMAIL = 'pouyemoussa826@gmail.com';
const DEFAULT_SITE_URL = 'https://almouhidtransport.vercel.app';
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_PER_IP = 6;
const DEDUPE_TTL_MS = 30 * 60 * 1000;

export interface ValidatedQuoteNotification {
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
  hasPhoto: boolean;
  videoFileName: string;
  coordinates: string;
}

export interface NotificationResult {
  statusCode: number;
  sent: boolean;
  provider?: 'resend' | 'smtp';
  reason?: string;
}

const ipHits = new Map<string, number[]>();
const sentReferences = new Map<string, number>();

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function stripHeaderChars(value: string): string {
  return value.replace(/[\r\n\t]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveSafeBaseUrl(): string {
  const raw = (process.env.APP_URL || DEFAULT_SITE_URL).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Fallback below
  }
  return DEFAULT_SITE_URL;
}

function resolveRecipientEmail(): string {
  const configured = (process.env.QUOTE_NOTIFICATION_EMAIL || '').trim();
  if (/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(configured)) {
    return configured;
  }
  return DEFAULT_RECIPIENT_EMAIL;
}

function pruneCaches(now: number): void {
  for (const [ip, timestamps] of ipHits.entries()) {
    const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (recent.length === 0) {
      ipHits.delete(ip);
    } else {
      ipHits.set(ip, recent);
    }
  }
  for (const [ref, ts] of sentReferences.entries()) {
    if (now - ts >= DEDUPE_TTL_MS) {
      sentReferences.delete(ref);
    }
  }
}

export function isSameOriginRequest(
  originHeader: string | undefined,
  hostHeader: string | undefined
): boolean {
  if (!originHeader || !hostHeader) return true;
  try {
    const parsedOrigin = new URL(originHeader);
    const primaryHost = hostHeader.split(',')[0].trim().toLowerCase();
    return parsedOrigin.host.toLowerCase() === primaryHost;
  } catch {
    return false;
  }
}

export function validateQuoteNotificationPayload(
  rawBody: unknown
): ValidatedQuoteNotification | null {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return null;
  }
  const data = rawBody as Record<string, unknown>;

  const reference = cleanText(data.reference, 32);
  if (!/^DEV-\d{4}-\d{4,6}$/.test(reference)) {
    return null;
  }

  const rawCountry = cleanText(data.countryCode, 8);
  const countryCode = /^\+\d{1,5}$/.test(rawCountry) ? rawCountry : '+221';

  const phone = cleanText(data.phone, 32);
  if (phone.replace(/\D/g, '').length < 6) {
    return null;
  }

  const departure = cleanText(data.departure, 200);
  if (departure.length < 2) {
    return null;
  }

  if (!Array.isArray(data.destinations)) {
    return null;
  }
  const destinations = data.destinations
    .map((item) => cleanText(item, 200))
    .filter((item) => item.length >= 2)
    .slice(0, 10);

  if (destinations.length === 0) {
    return null;
  }

  const cargoType = cleanText(data.cargoType, 80);
  if (cargoType.length < 2) {
    return null;
  }

  const rawCoords = cleanText(data.coordinates, 64);
  const coordinates = /^-?\d{1,2}\.\d{1,7},\s*-?\d{1,3}\.\d{1,7}$/.test(rawCoords)
    ? rawCoords
    : '';

  return {
    reference,
    clientName: cleanText(data.clientName, 120) || 'Client particulier',
    countryCode,
    phone,
    departure,
    destinations,
    cargoType,
    vehicleCategory: cleanText(data.vehicleCategory, 80),
    preferredDate: cleanText(data.preferredDate, 40) || 'Non précisée',
    timeSlot: cleanText(data.timeSlot, 60) || 'Flexible',
    notes: cleanText(data.notes, 1500),
    hasPhoto: Boolean(data.hasPhoto),
    videoFileName: cleanText(data.videoFileName, 180),
    coordinates,
  };
}

function buildEmailContent(quote: ValidatedQuoteNotification): {
  subject: string;
  text: string;
  html: string;
} {
  const baseUrl = resolveSafeBaseUrl();
  const adminUrl = `${baseUrl}/kallahmou/devis/detail?id=${encodeURIComponent(quote.reference)}`;
  const fullPhone = `${quote.countryCode} ${quote.phone}`;
  const digitsOnly = `${quote.countryCode}${quote.phone}`.replace(/\D/g, '');
  const telHref = `tel:+${digitsOnly}`;
  const whatsappHref = `https://wa.me/${digitsOnly}`;
  const destinationSummary = quote.destinations.join(' → ');
  const mapsHref = quote.coordinates
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(quote.coordinates)}`
    : '';

  const subject = stripHeaderChars(
    `Nouvelle demande de devis ${quote.reference} — ${quote.departure} → ${quote.destinations[0]}`
  ).slice(0, 180);

  const textLines = [
    'AL MOUHID TRANSPORT — Nouvelle demande de devis',
    '',
    `Référence : ${quote.reference}`,
    `Téléphone / WhatsApp : ${fullPhone}`,
    `Départ : ${quote.departure}`,
    `Destination(s) : ${destinationSummary}`,
    `Type de chargement : ${quote.cargoType}`,
    ...(quote.vehicleCategory ? [`Véhicule souhaité : ${quote.vehicleCategory}`] : []),
    `Date souhaitée : ${quote.preferredDate}`,
    `Créneau : ${quote.timeSlot}`,
    ...(quote.notes ? [`Description : ${quote.notes}`] : []),
    `Vidéo des bagages : ${quote.hasPhoto ? 'Oui (consultable dans l’espace admin)' : 'Non'}`,
    ...(quote.coordinates ? [`Position GPS : ${quote.coordinates} (${mapsHref})`] : []),
    '',
    `Ouvrir dans l'espace admin : ${adminUrl}`,
    `Contacter sur WhatsApp : ${whatsappHref}`,
  ];

  const rows: Array<{ label: string; valueHtml: string }> = [
    { label: 'Référence', valueHtml: `<strong>${escapeHtml(quote.reference)}</strong>` },
    {
      label: 'Téléphone / WhatsApp',
      valueHtml: `<a href="${telHref}" style="color:#101F38;font-weight:700;text-decoration:none;">${escapeHtml(fullPhone)}</a>`,
    },
    { label: 'Lieu de départ', valueHtml: escapeHtml(quote.departure) },
    { label: 'Destination(s)', valueHtml: escapeHtml(destinationSummary) },
    { label: 'Type de chargement', valueHtml: escapeHtml(quote.cargoType) },
    ...(quote.vehicleCategory
      ? [{ label: 'Véhicule souhaité', valueHtml: escapeHtml(quote.vehicleCategory) }]
      : []),
    { label: 'Date souhaitée', valueHtml: escapeHtml(quote.preferredDate) },
    { label: 'Créneau', valueHtml: escapeHtml(quote.timeSlot) },
    ...(quote.notes
      ? [
          {
            label: 'Description',
            valueHtml: escapeHtml(quote.notes).replace(/\n/g, '<br />'),
          },
        ]
      : []),
    {
      label: 'Vidéo des bagages',
      valueHtml: quote.hasPhoto
        ? `<strong style="color:#7B5902;">Oui</strong> (à visionner dans l'espace admin)`
        : 'Aucune vidéo jointe',
    },
    ...(quote.coordinates
      ? [
          {
            label: 'Position GPS',
            valueHtml: `<a href="${mapsHref}" target="_blank" rel="noopener noreferrer" style="color:#7B5902;font-weight:600;">${escapeHtml(quote.coordinates)} (Voir sur Google Maps)</a>`,
          },
        ]
      : []),
  ];

  const rowsHtml = rows
    .map(
      (row) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;color:#44474D;font-size:13px;font-weight:600;width:38%;vertical-align:top;">
            ${row.label}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;color:#101F38;font-size:14px;vertical-align:top;">
            ${row.valueHtml}
          </td>
        </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:24px;background-color:#F5F6F8;font-family:Arial,Helvetica,sans-serif;color:#101F38;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#FFFFFF;border-radius:8px;overflow:hidden;border:1px solid #D8DCE3;">
      <tr>
        <td style="background-color:#101F38;padding:22px 24px;border-bottom:3px solid #C49A45;">
          <p style="margin:0;color:#C49A45;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
            Al Mouhid Transport
          </p>
          <h1 style="margin:6px 0 0;color:#FFFFFF;font-size:20px;line-height:1.3;">
            Nouvelle demande de devis reçue
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
            ${rowsHtml}
          </table>
          <div style="margin-top:24px;text-align:center;">
            <a href="${adminUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;background-color:#101F38;color:#FFFFFF;text-decoration:none;border-radius:6px;font-size:14px;font-weight:700;margin:4px;">
              Ouvrir dans l'espace admin
            </a>
            <a href="${whatsappHref}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;background-color:#0E7569;color:#FFFFFF;text-decoration:none;border-radius:6px;font-size:14px;font-weight:700;margin:4px;">
              Répondre sur WhatsApp
            </a>
          </div>
        </td>
      </tr>
      <tr>
        <td style="background-color:#F5F6F8;padding:14px 24px;text-align:center;font-size:12px;color:#44474D;border-top:1px solid #E5E7EB;">
          Notification automatique envoyée depuis le site Al Mouhid Transport.
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text: textLines.join('\n'), html };
}

async function sendViaResend(
  apiKey: string,
  to: string,
  subject: string,
  text: string,
  html: string
): Promise<boolean> {
  const from =
    (process.env.SMTP_FROM || '').trim() || 'Al Mouhid Transport <onboarding@resend.dev>';

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    console.error(`[quote-email] Resend returned HTTP ${response.status}`);
    return false;
  }
  return true;
}

async function sendViaSmtp(
  user: string,
  pass: string,
  to: string,
  subject: string,
  text: string,
  html: string
): Promise<boolean> {
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number.parseInt(process.env.SMTP_PORT || '465', 10);
  const resolvedPort = Number.isFinite(port) && port > 0 ? port : 465;
  const secure = resolvedPort === 465;
  const from = (process.env.SMTP_FROM || '').trim() || `Al Mouhid Transport <${user}>`;

  const transporter = nodemailer.createTransport({
    host,
    port: resolvedPort,
    secure,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
  return true;
}

export async function processQuoteEmailNotification(
  rawBody: unknown,
  clientIp: string
): Promise<NotificationResult> {
  const quote = validateQuoteNotificationPayload(rawBody);
  if (!quote) {
    return { statusCode: 400, sent: false, reason: 'invalid_payload' };
  }

  const now = Date.now();
  pruneCaches(now);

  if (sentReferences.has(quote.reference)) {
    return { statusCode: 200, sent: true, reason: 'already_notified' };
  }

  const hits = ipHits.get(clientIp) || [];
  if (hits.length >= RATE_LIMIT_MAX_PER_IP) {
    return { statusCode: 429, sent: false, reason: 'rate_limited' };
  }
  ipHits.set(clientIp, [...hits, now]);

  const recipient = resolveRecipientEmail();
  const { subject, text, html } = buildEmailContent(quote);

  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();

  if (!resendKey && (!smtpUser || !smtpPass)) {
    console.warn(
      '[quote-email] Email notification skipped: configure RESEND_API_KEY or SMTP_USER/SMTP_PASS.'
    );
    return { statusCode: 200, sent: false, reason: 'email_not_configured' };
  }

  try {
    if (resendKey) {
      const ok = await sendViaResend(resendKey, recipient, subject, text, html);
      if (ok) {
        sentReferences.set(quote.reference, now);
        return { statusCode: 200, sent: true, provider: 'resend' };
      }
    }

    if (smtpUser && smtpPass) {
      const ok = await sendViaSmtp(smtpUser, smtpPass, recipient, subject, text, html);
      if (ok) {
        sentReferences.set(quote.reference, now);
        return { statusCode: 200, sent: true, provider: 'smtp' };
      }
    }

    return { statusCode: 502, sent: false, reason: 'delivery_failed' };
  } catch (err) {
    console.error(
      '[quote-email] Failed to send notification:',
      err instanceof Error ? err.message : 'unknown error'
    );
    return { statusCode: 502, sent: false, reason: 'delivery_failed' };
  }
}
