'use client';

// Art prints in the Rent & Rally demo: Justin's art from the Shopify Studio Gallery.
// Switched on and priced in the admin (Shopify Studio → Gallery → Art prints), saved in the
// "global_gallery" setting of justindematteis.com. While it's off, nothing about prints shows.
// On localhost, ?prints=preview shows the collection anyway so it can be checked before it goes on.
import { useEffect, useState } from 'react';
import { GALLERY_ART } from './galleryArt';

const DB = 'https://nowsajdmbpxvlvrhopjg.supabase.co/rest/v1/site_settings?select=value&site_key=eq.justindematteis&key=eq.global_gallery&limit=1';
const KEY = 'sb_publishable_AZbVouJ6gN00dQGdZwPjog_GTQR0J-w';

// Sizes Wheels Auto prints. Prices are placeholders until the admin saves real ones.
export const PRINT_DEFAULTS = {
  on: false,
  heading: 'Art Prints',
  intro: 'Pop art by Justin DeMatteis, printed to order in Ontario. Pick a size and a finish.',
  finishes: [
    { key: 'paper', label: 'Art print', note: 'Artists paper, unframed' },
    { key: 'panel', label: 'Wall panel', note: '1/4" Bubble X panel, ready to hang' },
  ],
  sizes: [
    { size: '22 × 28 in', paper: 129, panel: 199 },
    { size: '24 × 36 in', paper: 159, panel: 249 },
    { size: '32 × 48 in', paper: 239, panel: 379 },
  ],
};

export const printSlug = title => String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function printPrice(shop, sizeIndex, finishKey) {
  return Number(shop.sizes[sizeIndex]?.[finishKey]) || 0;
}
export const fromPrice = shop => Math.min(...shop.sizes.flatMap(s => shop.finishes.map(f => Number(s[f.key]) || Infinity)));

function preview() {
  if (typeof window === 'undefined') return false;
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return false;
  try {
    if (new URLSearchParams(window.location.search).get('prints') === 'preview') sessionStorage.setItem('rr-prints-preview', '1');
    return sessionStorage.getItem('rr-prints-preview') === '1';
  } catch { return false; }
}

function build(saved) {
  const cfg = { ...PRINT_DEFAULTS, ...(saved?.printShop || {}) };
  const sizes = (Array.isArray(cfg.sizes) && cfg.sizes.length ? cfg.sizes : PRINT_DEFAULTS.sizes).filter(s => s?.size);
  const all = (Array.isArray(saved?.items) ? saved.items : GALLERY_ART).filter(i => i?.image && !i.hidden);
  const isPreview = preview();
  // Only pieces ticked "Sell as a print" are listed. In preview with nothing ticked yet, show them all.
  let items = all.filter(i => i.print);
  if (isPreview && !items.length) items = all;
  const seen = {};
  items = items.map(i => {
    let slug = printSlug(i.title) || 'print';
    seen[slug] = (seen[slug] || 0) + 1;
    if (seen[slug] > 1) slug += `-${seen[slug]}`;
    return { slug, title: i.title || 'Untitled', collection: i.collection || '', image: i.image };
  });
  return { ...cfg, sizes, finishes: PRINT_DEFAULTS.finishes, on: !!cfg.on || isPreview, preview: isPreview && !cfg.on, items };
}

let cached = null;
let loading = null;
function load() {
  if (cached) return Promise.resolve(cached);
  if (!loading) {
    loading = fetch(DB, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } })
      .then(r => (r.ok ? r.json() : []))
      .catch(() => [])
      .then(rows => (cached = build(rows?.[0]?.value || null)));
  }
  return loading;
}

// { ready, on, items, sizes, finishes, ... }
export function usePrintShop() {
  const [shop, setShop] = useState(() => (cached ? { ...cached, ready: true } : { ...PRINT_DEFAULTS, items: [], ready: false }));
  useEffect(() => {
    let live = true;
    load().then(s => live && setShop({ ...s, ready: true }));
    return () => { live = false; };
  }, []);
  return shop;
}
