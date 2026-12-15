import type { QuoteStatus, TransportStatus } from '../types/transport';

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  let classes = 'bg-light-surface-container text-light-on-surface border-light-outline-variant/60';
  if (status === 'À contacter') {
    classes = 'bg-light-secondary-container text-light-on-secondary-container border-brand-gold/40';
  } else if (status === 'Accepté') {
    classes = 'bg-brand-navy text-brand-white border-brand-navy';
  } else if (status === 'Annulé') {
    classes = 'bg-light-error/10 text-light-error border-light-error/30';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded border font-label text-xs font-semibold whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  );
}

export function TransportStatusBadge({ status }: { status: TransportStatus }) {
  let classes = 'bg-light-surface-container text-light-on-surface border-light-outline-variant/60';
  if (status === 'En cours de transport') {
    classes = 'bg-light-secondary-container text-light-on-secondary-container border-brand-gold/40';
  } else if (status === 'Livraison effectuée') {
    classes = 'bg-brand-navy text-brand-white border-brand-navy';
  } else if (status === 'Transport annulé') {
    classes = 'bg-light-error/10 text-light-error border-light-error/30';
  } else if (status === 'Transport confirmé') {
    classes = 'bg-light-surface-container-low text-brand-navy border-light-outline-variant';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded border font-label text-xs font-semibold whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  );
}
