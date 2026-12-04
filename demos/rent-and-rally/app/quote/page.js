import { DB_KEY, DB_URL, getCatalogue, settingsWithDefaults } from '@/lib/catalogue';
import { pageMeta } from '@/lib/seo';
import QuotePage from '@/components/QuotePage';

export const metadata = pageMeta({ title: 'Your Quote', description: 'Review your rental quote and send it to our team.', path: '/quote', noindex: true });

export default async function Quote() {
  const catalogue = await getCatalogue();
  const s = settingsWithDefaults(catalogue.settings);
  // Only what the quote page needs, so the page stays small.
  const products = Object.fromEntries(catalogue.products.map(p => [p.slug, { slug: p.slug, name: p.name, sku: p.sku, price: p.price, buy: p.buy || 0, pricing: p.pricing || null, category: p.category, related: (p.related || []).slice(0, 1), images: p.images.slice(0, 1) }]));
  const packages = Object.fromEntries(catalogue.packages.map(pk => [pk.slug, { slug: pk.slug, name: pk.name, price: pk.price, image: pk.image, items: pk.items }]));
  return <main id="main"><QuotePage products={products} packages={packages} siteName={s.site_name} contactEmail={s.email} dbUrl={DB_URL} dbKey={DB_KEY}/></main>;
}
