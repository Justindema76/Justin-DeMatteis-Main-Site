import { absoluteUrl, getBaseUrl } from './catalogue';

const clip = (text, max) => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : cut.length).replace(/[,.;:\s]+$/, '')}…`;
};

// Page metadata: an admin-entered SEO title/description wins, otherwise a sensible one is generated.
export function pageMeta({ title, description, path, image, noindex = false, absoluteTitle = false }) {
  const url = absoluteUrl(path || '/');
  const desc = clip(description, 158);
  const img = image ? absoluteUrl(image) : '';
  const meta = {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: url },
    openGraph: { type: 'website', locale: 'en_CA', url, title, description: desc, ...(img ? { images: [{ url: img, alt: title }] } : {}) },
    twitter: { card: img ? 'summary_large_image' : 'summary', title, description: desc, ...(img ? { images: [img] } : {}) },
  };
  // Leave `robots` out unless needed, so the site-wide rule (index only on production) still applies.
  if (noindex) meta.robots = { index: false, follow: true };
  return meta;
}

export function builderMeta(pageData, fallback) {
  const root = pageData?.root?.props || {};
  return pageMeta({
    ...fallback,
    title: String(root.seoTitle || '').trim() || fallback.title,
    description: String(root.seoDescription || '').trim() || fallback.description,
    image: root.ogImage || fallback.image,
  });
}

export function JsonLd({ data }) {
  // JSON-LD for Google rich results. `<` is escaped so text can't close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}/>;
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

const AREA_NAMES = ['Hamilton', 'Stoney Creek', 'Burlington', 'Niagara', 'Greater Toronto Area'];

export function businessLd(settings) {
  const sameAs = (settings.sameAs || [settings.facebook_url, settings.instagram_url, settings.tiktok_url]).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${getBaseUrl()}/#business`,
    name: settings.site_name,
    description: settings.seo_description,
    url: getBaseUrl(),
    image: settings.seo_image ? absoluteUrl(settings.seo_image) : absoluteUrl('/img/gorilla-1.jpg'),
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    priceRange: '$$',
    areaServed: AREA_NAMES.map(name => ({ '@type': 'Place', name })),
    address: { '@type': 'PostalAddress', addressLocality: 'Hamilton', addressRegion: 'ON', addressCountry: 'CA' },
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

// A rental shown as a product with a per-day price.
export function rentalLd(product, categoryName) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku || undefined,
    category: categoryName || undefined,
    image: product.images.map(absoluteUrl),
    description: product.description.join(' ') || product.name,
    url: absoluteUrl(`/rental/${product.slug}`),
    offers: product.price > 0 ? {
      '@type': 'Offer',
      priceCurrency: 'CAD',
      price: product.price.toFixed(2),
      availability: 'https://schema.org/InStock',
      businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: product.price.toFixed(2), priceCurrency: 'CAD', unitCode: 'DAY', unitText: 'per day' },
      seller: { '@id': `${getBaseUrl()}/#business` },
    } : {
      // Shop item: sold, not rented
      '@type': 'Offer',
      priceCurrency: 'CAD',
      price: Number(product.buy || 0).toFixed(2),
      availability: 'https://schema.org/InStock',
      businessFunction: 'http://purl.org/goodrelations/v1#Sell',
      seller: { '@id': `${getBaseUrl()}/#business` },
    },
  };
}

export function packageLd(pk, products) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: pk.name,
    image: [pk.image, ...pk.items.map(i => products[i.product]?.images?.[0])].filter(Boolean).map(absoluteUrl),
    description: pk.description || pk.name,
    url: absoluteUrl(`/packages/${pk.slug}`),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'CAD',
      price: pk.price.toFixed(2),
      availability: 'https://schema.org/InStock',
      businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: pk.price.toFixed(2), priceCurrency: 'CAD', unitCode: 'DAY', unitText: 'per day' },
      seller: { '@id': `${getBaseUrl()}/#business` },
    },
  };
}

export function itemListLd(items, pathFor) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(pathFor(item)), name: item.name })),
  };
}

export function faqLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
}

export { clip };
