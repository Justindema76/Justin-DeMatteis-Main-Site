// The art store's catalogue: Justin's art from the Shopify Studio Gallery (lib/galleryArt.js is a
// copy of the website's built-in gallery, refreshed by `npm run demo`).
import { GALLERY_ART, GALLERY_COLLECTIONS } from './galleryArt';

export const BASE = '/shopify-studio/art-store';
export const STORE_NAME = 'Justin DeMatteis Art';

export const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const fileOf = url => String(url || '').split('/').pop().split('?')[0];

// Room photos for the pieces that have one (made in the print store chat).
const ROOMS = {
  'pop-portrait-10.webp': ['wall-front-pair-v2.jpg'],
  'pop-portrait-19.webp': ['wall-front-pair-v2.jpg'],
  'pop-portrait-12.webp': ['living-room-v2.jpg'],
  'pop-portrait-17.webp': ['wall-hallway-angle-v3.jpg'],
  'pop-portrait-21.webp': ['living-room-v3.jpg'],
};

// Brand problems (Marilyn, Coca-Cola, Campbell's, LV): pieces with a new clean version use it
// (public/art), pieces without one are left out of the store until Justin makes a replacement.
const REPLACED = {
  'Kiss Me Diner': 'kiss-me-diner-v3.webp',
  'Kiss Me': 'kiss-me-v3.webp',
  'Pop! Boom!': ['pop-boom-v2.webp', 'drive-in-movie-v1.webp'],
  'Bam!': ['bam-v2.webp', 'diner-car-v1.webp'],
  'Pow Bam Wow': 'pow-bam-wow-v3.webp',
  'Wow Cruiser': 'wow-cruiser-v3.webp',
  'Pow! Bam!': 'pow-bam-v3.webp',
  'I Will Love You Forever': 'i-will-love-you-forever-v2.webp',
};
export const NEEDS_REPLACEMENT = ['Movie Night', 'Jukebox Diner', 'Boom Town', 'Diner Boom', 'Four of a Kind', 'Pop! Cruiser', 'Love Forever'];

// [tall, wide]: the same art in a wide layout is a variant of the piece (Shape: Tall / Wide), not a new piece.
const art = name => `${BASE}/art/${name}`;
const swap = (piece, r) => (Array.isArray(r) ? { ...piece, image: art(r[0]), wide: art(r[1]) } : { ...piece, image: art(r) });

// New pieces in the store that aren't in the gallery yet.
const EXTRA = [
  { collection: 'Neon Lips', title: 'Neon Kiss - Full', image: art('neon-kiss-full-v1.webp') },
  { collection: '50s', title: "Mearle's Drive In", image: art('mearles-drive-in-tall-v1.webp'), wide: art('mearles-drive-in-wide-v1.webp') },
];

// Same art in two crops shares a name: "Name" and "Name - Close Up".
const RENAMED = { 'Neon Kiss': 'Neon Kiss - Close Up', 'Pink Drip': 'Neon Kiss' };
// Wide versions added to existing pieces (by store title).
const WIDE = { 'Neon Kiss': 'neon-kiss-wide-v1.webp', 'Red Bite': 'red-bite-wide-v1.webp' };

const seen = {};
export const PRODUCTS = GALLERY_ART.filter(piece => !NEEDS_REPLACEMENT.includes(piece.title)).map(piece => (
  REPLACED[piece.title] ? swap(piece, REPLACED[piece.title]) : piece
)).map(piece => (RENAMED[piece.title] ? { ...piece, title: RENAMED[piece.title] } : piece)).map(piece => (WIDE[piece.title] ? { ...piece, wide: art(WIDE[piece.title]) } : piece)).concat(EXTRA).map((piece, i) => {
  let slug = slugify(piece.title) || `print-${i + 1}`;
  seen[slug] = (seen[slug] || 0) + 1;
  if (seen[slug] > 1) slug += `-${seen[slug]}`;
  return {
    slug,
    title: piece.title,
    collection: piece.collection,
    image: piece.image,
    file: fileOf(piece.image),
    rooms: (ROOMS[fileOf(piece.image)] || []).map(f => `${BASE}/rooms/${f}`),
    landscape: !!piece.landscape,
    wide: piece.wide || '',
    order: i,
  };
});

// Store-only collections (not in the gallery yet) go after the gallery's.
const STORE_COLLECTIONS = ['50s'];
export const COLLECTIONS = [...new Set([...GALLERY_COLLECTIONS, ...STORE_COLLECTIONS])].map(name => ({ name, slug: slugify(name) }));

// Every piece in the gallery is listed (pieces hidden in the admin gallery are left out).
export const DEFAULT_FOR_SALE = () => true;

// Sizes and materials from Wheels Auto's "Custom Printed Posters or Panels" (SKU CPP). The material goes
// with the size: 22×28 and 24×36 are Artists Paper only, 32×48 and 48×96 are 1/4" Bubble X only.
// Wheels' price (CAD): 49.95, 59.95, 119.95, 189.95. Selling prices are placeholders (about 2.5× Wheels)
// until Justin sets them in the admin (Shopify Studio → Gallery → Art prints).
export const MATERIALS = [
  { key: 'paper', label: 'Art Print', note: 'Artists Paper' },
  { key: 'panel', label: 'Panel', note: '1/4" Bubble X' },
];
export const SIZES = [
  { key: 'M', size: '22 × 28 in', tag: '', material: 'paper', price: 129 },
  { key: 'L', size: '24 × 36 in', tag: '', material: 'paper', price: 159 },
  { key: 'XL', size: '32 × 48 in', tag: '', material: 'panel', price: 299 },
  { key: 'XXL', size: '48 × 96 in', tag: '', material: 'panel', price: 479 },
];
export const materialOf = s => MATERIALS.find(m => m.key === s?.material) || MATERIALS[0];

// Landscape pieces print wide: 22 × 28 in becomes 28 × 22 in.
export const sizeLabel = (s, p) => (p?.landscape ? s.size.replace(/^(\d+) × (\d+)/, '$2 × $1') : s.size);

// The piece as shown for a shape: 'wide' uses the wide version when there is one.
export const inShape = (p, shape) => (shape === 'wide' && p.wide ? { ...p, image: p.wide, landscape: true, rooms: [] } : p);

export const money = n => `$${Number(n || 0).toFixed(2)}`;
export const money0 = n => `$${Math.round(Number(n || 0))}`;
