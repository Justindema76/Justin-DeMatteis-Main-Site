// Snapshot of the live Rent & Rally catalogue (published rows only) for the Shopify Studio demo.
// The demo is a static copy, so it never changes the Rent & Rally admin or its quote inbox.
// Run: node scripts/snapshot.mjs   (RR_IMG=/path/to/Rent-and-Rally/web/public/img to copy photos)
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const BASE = '/shopify-studio/rent-and-rally';
const DB = 'https://nowsajdmbpxvlvrhopjg.supabase.co/rest/v1/';
const KEY = 'sb_publishable_AZbVouJ6gN00dQGdZwPjog_GTQR0J-w';
const IMG_SRC = process.env.RR_IMG || join(process.env.HOME, 'Library/Mobile Documents/com~apple~CloudDocs/Justin-Apps/Rent-and-Rally/web/public/img');

const get = async path => {
  const r = await fetch(DB + path, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};
const published = '&status=eq.published&order=sort_order.asc,name.asc';
const [categories, products, packages, settings, pages, styles] = await Promise.all([
  get(`rentrally_categories?select=*${published}`),
  get(`rentrally_products?select=*${published}`),
  get(`rentrally_packages?select=*${published}`),
  get('rentrally_site_settings?select=key,value'),
  get('site_pages?site_key=eq.rentrally&select=page_id,content'),
  get('site_settings?site_key=eq.rentrally&key=eq.global_styles&select=value&limit=1'),
]);

const data = {
  takenAt: new Date().toISOString(),
  categories, products, packages, settings,
  pages: Object.fromEntries(pages.map(p => [p.page_id, p.content])),
  globalStyles: styles[0]?.value || null,
};

// Launch photos live on the old vercel.app site: serve them from this demo instead.
let json = JSON.stringify(data, null, 1)
  .replace(/"https:\/\/rent-and-rally\.vercel\.app\/img\//g, `"${BASE}/img/`)
  .replace(/"\/img\//g, `"${BASE}/img/`);
const files = new Set([...json.matchAll(new RegExp(`${BASE}/img/([^"?#]+)`, 'g'))].map(m => decodeURIComponent(m[1])));
// The fallback pictures the pages use when a photo is blank.
['gorilla-1.jpg', 'tent10-2.jpg'].forEach(f => files.add(f));
writeFileSync(join(root, 'lib/snapshot.json'), json);

const out = join(root, 'public/img');
mkdirSync(out, { recursive: true });
let copied = 0, missing = [];
for (const f of files) {
  const src = join(IMG_SRC, f);
  if (existsSync(src)) { copyFileSync(src, join(out, f)); copied++; } else missing.push(f);
}
console.log(`${products.length} products, ${categories.length} categories, ${packages.length} packages; ${copied} photos copied`);
if (missing.length) console.log('Missing photos:', missing.join(', '));
