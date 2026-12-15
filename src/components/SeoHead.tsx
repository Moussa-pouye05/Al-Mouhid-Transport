import { useEffect } from 'react';
import { BRAND_CONTACT, SEO_FAQ_ITEMS, SEO_SERVICES } from '../data/catalog';
import type { AppRoute } from '../types/transport';

interface RouteSeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function getRouteSeo(route: AppRoute, origin: string): RouteSeoConfig {
  const baseUrl = origin.replace(/\/+$/, '');

  switch (route.page) {
    case 'accueil': {
      const servicesGraph = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Prestations de transport AL MOUHID TRANSPORT au Sénégal',
        itemListElement: SEO_SERVICES.map((srv, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Service',
            name: srv.title,
            description: srv.description,
            areaServed: {
              '@type': 'Country',
              name: 'Sénégal',
            },
            provider: {
              '@type': 'MovingCompany',
              name: 'AL MOUHID TRANSPORT',
              telephone: '+221771110168',
            },
          },
        })),
      };

      const faqGraph = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: SEO_FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      };

      const breadcrumbGraph = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: `${baseUrl}/`,
          },
        ],
      };

      return {
        title: 'AL MOUHID TRANSPORT — Transport de bagages & déménagement Sénégal',
        description:
          'Al Mouhid Transport : transport de bagages (taxi bagage), déménagement, livraison de marchandises et emballage à Dakar et partout au Sénégal. Devis rapide.',
        canonicalPath: '/',
        robots: 'index, follow',
        jsonLd: [servicesGraph, faqGraph, breadcrumbGraph],
      };
    }

    case 'devis': {
      return {
        title: 'Demander un devis de transport et déménagement | AL MOUHID TRANSPORT',
        description:
          'Obtenez un devis rapide pour votre transport de bagages, taxi bagage, déménagement de meubles ou livraison de marchandises à Dakar et partout au Sénégal.',
        canonicalPath: '/devis',
        robots: 'index, follow',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${baseUrl}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Demander un devis',
                item: `${baseUrl}/devis`,
              },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: 'Devis de transport de bagages, marchandises et déménagement au Sénégal',
            provider: {
              '@type': 'MovingCompany',
              name: 'AL MOUHID TRANSPORT',
              telephone: '+221771110168',
              email: BRAND_CONTACT.email,
            },
            areaServed: { '@type': 'Country', name: 'Sénégal' },
          },
        ],
      };
    }

    case 'suivi': {
      return {
        title: 'Suivre mon transport au Sénégal | AL MOUHID TRANSPORT',
        description:
          'Consultez en temps réel l’avancement de votre déménagement, transport de bagages ou livraison de marchandises avec votre numéro de suivi AL MOUHID TRANSPORT.',
        canonicalPath: '/suivi',
        robots: 'index, follow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${baseUrl}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Suivre mon transport',
              item: `${baseUrl}/suivi`,
            },
          ],
        },
      };
    }

    case 'devis-confirmation': {
      return {
        title: 'Confirmation de demande de devis | AL MOUHID TRANSPORT',
        description:
          'Votre demande de devis de transport a bien été enregistrée par AL MOUHID TRANSPORT.',
        canonicalPath: '/devis/confirmation',
        robots: 'noindex, nofollow',
      };
    }

    case 'not-found': {
      return {
        title: 'Page introuvable (404) | AL MOUHID TRANSPORT',
        description:
          'La page demandée est introuvable. Retournez à l’accueil d’AL MOUHID TRANSPORT pour demander un devis ou suivre votre transport au Sénégal.',
        canonicalPath: '/404',
        robots: 'noindex, follow',
      };
    }

    default: {
      return {
        title: 'Administration | AL MOUHID TRANSPORT',
        description: 'Espace d’administration AL MOUHID TRANSPORT.',
        canonicalPath: '/kallahmou',
        robots: 'noindex, nofollow',
      };
    }
  }
}

const PRODUCTION_ORIGIN = 'https://almouhidtransport.vercel.app';

export function SeoHead({ route }: { route: AppRoute }) {
  useEffect(() => {
    const origin = window.location.hostname.endsWith('.vercel.app')
      ? PRODUCTION_ORIGIN
      : window.location.origin;
    const seo = getRouteSeo(route, origin);
    const canonicalUrl = `${origin.replace(/\/+$/, '')}${seo.canonicalPath}`;

    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta(
      'property',
      'og:image',
      `${origin.replace(/\/+$/, '')}/assets/images/al-mouhid-transport-senegal-og.jpg`
    );

    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta(
      'name',
      'twitter:image',
      `${origin.replace(/\/+$/, '')}/assets/images/al-mouhid-transport-senegal-og.jpg`
    );

    const existingScript = document.getElementById('amt-route-jsonld');
    if (existingScript) {
      existingScript.remove();
    }

    if (seo.jsonLd) {
      const script = document.createElement('script');
      script.id = 'amt-route-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(seo.jsonLd);
      document.head.appendChild(script);
    }
  }, [route]);

  return null;
}
