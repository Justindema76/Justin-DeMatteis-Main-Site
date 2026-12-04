import { isForSale, parsePricing } from './periods';
// Everything the website shows comes from the Rent & Rally admin (Supabase).
// Pages re-read it every ~15 seconds, so admin edits show up quickly.
// lib/seed.js is the fallback if the database can't be reached or has nothing published.
import { cache } from 'react';
import { STARTER_CATEGORIES, STARTER_PACKAGES, STARTER_PRODUCTS } from './seed';
import snapshot from './snapshot.json';

export const SITE_KEY = 'rentrally';
// The site never names or links the supplier.
const noSupplier = text => String(text).replace(/\$\$(\d)/g, '$$$1').replace(/ at the Wheels price/g, '').replace(/Wheels doesn't list custom ([a-z ]+?) flags, so we'll get you a price/g, "We'll get you a price for your custom $1 flag");

export const DB_URL = 'https://nowsajdmbpxvlvrhopjg.supabase.co';
export const DB_KEY = 'sb_publishable_AZbVouJ6gN00dQGdZwPjog_GTQR0J-w';

// Shopify Studio demo: a static copy on justindematteis.com, kept out of Google.
export const isProductionDeploy = false;
export const BASE_PATH = '/shopify-studio/rent-and-rally';

// The demo reads a snapshot of the live catalogue (scripts/snapshot.mjs), never the database,
// so it can't change the real Rent & Rally admin.
const SNAP = snapshot;
async function dbGet(path) {
  const table = path.split('?')[0];
  if (table === 'rentrally_categories') return SNAP.categories;
  if (table === 'rentrally_products') return SNAP.products;
  if (table === 'rentrally_packages') return SNAP.packages;
  if (table === 'rentrally_site_settings') return SNAP.settings;
  if (table === 'site_pages') { const id = /page_id=eq\.([^&]+)/.exec(path)?.[1]; const c = SNAP.pages[decodeURIComponent(id || '')]; return c ? [{ content: c }] : []; }
  if (table === 'site_settings' && path.includes('global_styles')) return SNAP.globalStyles ? [{ value: SNAP.globalStyles }] : [];
  return [];
}

const num = value => (value === null || value === undefined || value === '' ? null : Number(value));

// Options and choices switched off in the admin ("Show on website" unticked) never reach the site.
const liveOptions = options => (options || [])
  .filter(o => o && !o.off)
  .map(o => ({ ...o, values: (o.values || []).filter(v => !(v && typeof v === 'object' && v.off)) }))
  .filter(o => o.values.length);

function normalizeProduct(p) {
  p = { ...p, options: liveOptions(p.options) };
  const pricing = parsePricing(p.options);
  return {
    pricing,
    slug: p.slug,
    category: p.category_slug || '',
    sku: p.sku || '',
    name: p.name,
    images: (p.images || []).filter(Boolean),
    price: num(p.day_rate) || 0,
    buy: num(p.buy_price),
    buyNote: p.buy_note || '',
    buyUrl: p.buy_url || '',
    badge: p.badge || '',
    description: p.description || [],
    features: p.features || [],
    specs: (p.specs || []).filter(row => row?.label),
    options: (p.options || []).filter(o => o.style !== 'pricing').map(o => ({ label: o.label, ...(o.style ? { style: o.style } : {}), ...(o.when ? { when: o.when } : {}), ...(o.hint ? { hint: o.hint } : {}), values: (o.values || []).map(v => (typeof v === 'string' ? { v: v.replace(/\$\$(\d)/g, '$$$1') } : { ...v, v: String(v.v || '').replace(/\$\$(\d)/g, '$$$1'), ...(v.note ? { note: noSupplier(v.note) } : {}) })) })),
    related: p.related || [],
    featured: !!p.featured,
    seoTitle: p.seo_title || '',
    seoDescription: p.seo_description || '',
    updatedAt: p.updated_at || '',
  };
}

function normalizePackage(pk) {
  return {
    slug: pk.slug,
    tag: pk.tag || '',
    name: pk.name,
    image: pk.hero_image || '',
    price: num(pk.day_rate) || 0,
    items: (pk.items || []).filter(i => i?.product && !i.addon).map(i => ({ product: i.product, qty: Math.max(1, Number(i.qty) || 1) })),
    addons: (pk.items || []).filter(i => i?.product && i.addon).map(i => i.product),
    description: pk.description || '',
    goodFor: pk.good_for || [],
    seoTitle: pk.seo_title || '',
    seoDescription: pk.seo_description || '',
    updatedAt: pk.updated_at || '',
  };
}

function normalizeCategory(c) {
  return {
    slug: c.slug,
    name: c.name,
    blurb: c.blurb || '',
    image: c.image || '',
    seoTitle: c.seo_title || '',
    seoDescription: c.seo_description || '',
    updatedAt: c.updated_at || '',
  };
}

// The first launch photos (served from /img/) are replaced by the photos set on the rentals in the admin.
// A package or category photo that was uploaded in the admin is always kept.
const starterPhoto = url => !url || /(^|vercel\.app|rent-and-rally)\/img\//.test(url);
function freshPhoto(current, products) {
  if (!starterPhoto(current)) return current;
  const firsts = products.map(p => p?.images?.[0]).filter(Boolean);
  return firsts.find(u => !starterPhoto(u)) || firsts[0] || current;
}

// Package prices are automatic: 10% under renting the pieces separately (only rentals that are on),
// rounded to end in 9. Changing a rental's price updates every package that includes it.
export const PACKAGE_DISCOUNT = 0.10;
export const autoPackagePrice = list => (list > 0 ? Math.max(1, Math.round((list * (1 - PACKAGE_DISCOUNT)) / 5) * 5 - 1) : 0);

export const BUY_MODES = ['supplier', 'shop', 'off'];

const published = '&status=eq.published&order=sort_order.asc,name.asc';

// One read per request, shared by every component that needs the catalogue.
export const getCatalogue = cache(async () => {
  const [categories, products, packages, settingRows] = await Promise.all([
    dbGet(`rentrally_categories?select=*${published}`),
    dbGet(`rentrally_products?select=*${published}`),
    dbGet(`rentrally_packages?select=*${published}`),
    dbGet('rentrally_site_settings?select=key,value'),
  ]);

  const live = Array.isArray(products) && products.length > 0;
  const settings = Object.fromEntries((settingRows || []).map(row => [row.key, row.value]));
  // "Prefer to own it?" (Admin › Website Settings): supplier = link to the supplier's page,
  // shop = our own Shop pages, off = no buying at all. Shop items only show in "shop".
  // The demo shows rent and buy: Shop items are always on.
  const buyMode = 'shop';
  const cats = (live ? categories || [] : STARTER_CATEGORIES).map(normalizeCategory);
  const prods = (live ? products : STARTER_PRODUCTS).map(normalizeProduct)
    .filter(p => buyMode === 'shop' || !isForSale(p))
    .map(p => (buyMode === 'off' ? { ...p, buy: null, buyUrl: '' } : p));
  const bySlug = Object.fromEntries(prods.map(p => [p.slug, p]));
  // A package only lists rentals that still exist; empty packages are hidden.
  const pkgs = (live ? packages || [] : STARTER_PACKAGES)
    .map(normalizePackage)
    .map(pk => ({ ...pk, items: pk.items.filter(i => bySlug[i.product]), addons: (pk.addons || []).filter(a => bySlug[a]) }))
    .filter(pk => pk.items.length)
    .map(pk => {
      const list = pk.items.reduce((sum, i) => sum + bySlug[i.product].price * i.qty, 0);
      return { ...pk, price: autoPackagePrice(list) || pk.price, image: freshPhoto(pk.image, pk.items.map(i => bySlug[i.product])) };
    });
  // Category tiles follow the photos of the rentals in them, unless a tile photo was uploaded.
  const tiles = cats.map(c => ({ ...c, image: freshPhoto(c.image, prods.filter(p => p.category === c.slug)) }));

  return {
    source: live ? 'live' : 'fallback',
    categories: tiles,
    products: prods,
    packages: pkgs,
    settings,
    buyMode,
  };
});

export function productMap(catalogue) {
  return Object.fromEntries(catalogue.products.map(p => [p.slug, p]));
}

export function packageListPrice(pk, products) {
  return pk.items.reduce((sum, item) => sum + (products[item.product]?.price || 0) * item.qty, 0);
}

// Site text from Admin › Website Settings, with the built-in wording when a field is blank.
export const SETTING_DEFAULTS = {
  site_name: 'Rent & Rally',
  tagline: 'Event & Promo Rentals',
  topbar_message: 'Planning an event? Message us for a same-day rental quote.',
  hours: '9 AM – 5 PM Monday to Friday',
  service_areas: 'Hamilton, Stoney Creek, Burlington, Niagara & the GTA',
  footer_note: 'Weekend delivery available',
  phone: '',
  email: '',
  seo_title: 'Rent & Rally | Event & Promotional Rentals in Hamilton, Niagara & the GTA',
  seo_description: 'Rent tents, air dancers, giant inflatables, flags, signs and banner stands. Delivered and set up across Hamilton, Stoney Creek, Burlington, Niagara and the GTA.',
  seo_image: '',
  google_site_verification: '',
  facebook_url: '',
  instagram_url: '',
  tiktok_url: '',
};

export function settingsWithDefaults(settings = {}) {
  return Object.fromEntries(Object.entries(SETTING_DEFAULTS).map(([key, fallback]) => [key, String(settings[key] || '').trim() || fallback]));
}

// Pages built in Admin › Website › Pages (the shared page builder, stored per site).
export const getBuilderPage = cache(async pageId => {
  const rows = await dbGet(`site_pages?site_key=eq.${SITE_KEY}&page_id=eq.${encodeURIComponent(pageId)}&select=content,published_at&limit=1`);
  const content = Array.isArray(rows) ? rows[0]?.content : null;
  return content && Array.isArray(content.content) ? content : null;
});

export const getSocialLinks = cache(async () => {
  const rows = await dbGet(`site_settings?site_key=eq.${SITE_KEY}&key=eq.social_links&select=value&limit=1`);
  const value = Array.isArray(rows) ? rows[0]?.value : null;
  return value && typeof value === 'object' ? value : {};
});

export const getGlobalStyles = cache(async () => {
  const rows = await dbGet(`site_settings?site_key=eq.${SITE_KEY}&key=eq.global_styles&select=value&limit=1`);
  const value = Array.isArray(rows) ? rows[0]?.value : null;
  return value && typeof value === 'object' ? value : null;
});

export function getBaseUrl() {
  return 'https://www.justindematteis.com/shopify-studio/rent-and-rally';
}

export const absoluteUrl = path => (!path ? '' : /^https?:/i.test(path) ? path : path.startsWith(BASE_PATH) ? `https://www.justindematteis.com${path}` : `${getBaseUrl()}${path.startsWith('/') ? '' : '/'}${path}`);

// Global Styles from the admin, mapped onto the site's CSS variables.
export function styleVars(styles) {
  if (!styles) return {};
  const map = {
    primary: '--red', primaryDark: '--red-dark', text: '--ink-2', muted: '--grey',
    border: '--line', lightSurface: '--bg-2', headingFont: '--head', bodyFont: '--body',
  };
  const vars = {};
  for (const [key, cssVar] of Object.entries(map)) if (styles[key]) vars[cssVar] = styles[key];
  if (styles.contentWidth) vars['--wrap'] = `${Number(styles.contentWidth)}px`;
  return vars;
}
