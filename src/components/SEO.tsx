import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  keywords?: string;
  jsonLd?: Record<string, unknown>;
}

const defaultSEO = {
  title: 'i-tudo - Aqui você encontra tudo o que precisa',
  description: '🛒 Marketplace · 🚗 Auto com vistoria cautelar · 💼 Vagas · 👥 Talentos — Tudo em um só lugar! 100% gratuito, contato direto via WhatsApp.',
  image: 'https://group-biz-link.lovable.app/og-image.png',
  url: 'https://group-biz-link.lovable.app',
  type: 'website' as const,
  keywords: 'marketplace, i-tudo, produtos, serviços, vagas, emprego, veículos, talentos, compra, venda, grátis',
};

export function useSEO(props: SEOProps = {}) {
  useEffect(() => {
    const {
      title = defaultSEO.title,
      description = defaultSEO.description,
      image = defaultSEO.image,
      url = defaultSEO.url,
      type = defaultSEO.type,
      keywords = defaultSEO.keywords,
      jsonLd,
    } = props;

    // Update document title
    document.title = title.includes('i-tudo') ? title : `${title} | i-tudo`;

    // Helper to update meta tags
    const updateMeta = (selector: string, content: string, attr = 'content') => {
      const element = document.querySelector(selector);
      if (element) {
        element.setAttribute(attr, content);
      } else {
        const meta = document.createElement('meta');
        if (selector.startsWith('meta[property=')) {
          const property = selector.match(/property="([^"]+)"/)?.[1];
          if (property) meta.setAttribute('property', property);
        } else if (selector.startsWith('meta[name=')) {
          const name = selector.match(/name="([^"]+)"/)?.[1];
          if (name) meta.setAttribute('name', name);
        }
        meta.setAttribute(attr, content);
        document.head.appendChild(meta);
      }
    };

    // Basic meta
    updateMeta('meta[name="description"]', description);
    updateMeta('meta[name="keywords"]', keywords);
    updateMeta('meta[name="author"]', 'i-tudo');

    // Open Graph
    updateMeta('meta[property="og:title"]', title);
    updateMeta('meta[property="og:description"]', description);
    updateMeta('meta[property="og:image"]', image);
    updateMeta('meta[property="og:url"]', url);
    updateMeta('meta[property="og:type"]', type);
    updateMeta('meta[property="og:site_name"]', 'i-tudo');
    updateMeta('meta[property="og:locale"]', 'pt_BR');

    // Twitter Card
    updateMeta('meta[name="twitter:card"]', 'summary_large_image');
    updateMeta('meta[name="twitter:title"]', title);
    updateMeta('meta[name="twitter:description"]', description);
    updateMeta('meta[name="twitter:image"]', image);

    // Additional SEO
    updateMeta('meta[name="robots"]', 'index, follow');
    updateMeta('meta[name="googlebot"]', 'index, follow');

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    // JSON-LD structured data
    const existingJsonLd = document.querySelector('script[data-seo-jsonld]');
    if (existingJsonLd) existingJsonLd.remove();

    const ldData = jsonLd || {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'i-tudo',
      url: defaultSEO.url,
      description: defaultSEO.description,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${defaultSEO.url}/marketplace?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-jsonld', 'true');
    script.textContent = JSON.stringify(ldData);
    document.head.appendChild(script);

    return () => {
      const el = document.querySelector('script[data-seo-jsonld]');
      if (el) el.remove();
    };
  }, [props]);
}

export function SEOHead(props: SEOProps) {
  useSEO(props);
  return null;
}
