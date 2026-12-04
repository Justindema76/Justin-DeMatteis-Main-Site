'use client';

// Live settings from the admin (Shopify Studio → Gallery → Art prints), saved in "global_gallery":
// on/off, prices per size, and which pieces are for sale ("Sell as an art print").
import { useEffect, useState } from 'react';
import { DEFAULT_FOR_SALE, PRODUCTS, SIZES, fileOf } from './store';

const URL = 'https://nowsajdmbpxvlvrhopjg.supabase.co/rest/v1/site_settings?select=value&site_key=eq.justindematteis&key=eq.global_gallery&limit=1';
const KEY = 'sb_publishable_AZbVouJ6gN00dQGdZwPjog_GTQR0J-w';

function build(saved) {
  const cfg = saved?.printShop || {};
  const savedSizes = Array.isArray(cfg.sizes) ? cfg.sizes : [];
  // Admin prices replace the placeholders size by size; labels and tags stay.
  const sizes = SIZES.map((s, i) => {
    const row = savedSizes.find(r => r?.size === s.size) || savedSizes[i];
    return row && Number(row.price) ? { ...s, price: Number(row.price) } : s;
  });
  const items = Array.isArray(saved?.items) ? saved.items : [];
  const hidden = new Set(items.filter(i => i?.hidden).map(i => fileOf(i.image)));
  const forSale = p => !hidden.has(p.file) && DEFAULT_FOR_SALE(p);
  return { on: !!cfg.on, sizes, products: PRODUCTS.filter(forSale) };
}

export const FALLBACK_SHOP = { ...build(null), ready: false };
let cached = null;
let loading = null;

export function useShop() {
  const [shop, setShop] = useState(cached || FALLBACK_SHOP);
  useEffect(() => {
    let live = true;
    if (!loading) {
      loading = fetch(URL, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } })
        .then(r => (r.ok ? r.json() : [])).catch(() => [])
        .then(rows => (cached = { ...build(rows?.[0]?.value || null), ready: true }));
    }
    loading.then(s => live && setShop(s));
    return () => { live = false; };
  }, []);
  return shop;
}

export const priceOf = (shop, sizeKey) => Number((shop.sizes.find(s => s.key === sizeKey) || shop.sizes[0]).price) || 0;
export const fromPrice = shop => Math.min(...shop.sizes.map(s => s.price));
