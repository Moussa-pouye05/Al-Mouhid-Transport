import { MessageCircle } from 'lucide-react';
import { BRAND_CONTACT } from '../data/catalog';

const WHATSAPP_PREFILL =
  'Bonjour AL MOUHID TRANSPORT, je souhaite obtenir un renseignement ou un devis pour un transport.';

export function FloatingWhatsAppButton() {
  const href = `${BRAND_CONTACT.whatsappHref}?text=${encodeURIComponent(WHATSAPP_PREFILL)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter Al Mouhid Transport sur WhatsApp"
      title="Discuter sur WhatsApp"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-[0_6px_20px_rgba(0,0,0,0.22)] transition-transform duration-200 hover:scale-105 hover:bg-[#22C35E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold"
    >
      <MessageCircle className="w-7 h-7 stroke-[2.2]" aria-hidden="true" />
    </a>
  );
}
