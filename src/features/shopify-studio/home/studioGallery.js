// Shopify Studio gallery (/shopify-studio/gallery): Justin's art in the Studio header, menu and footer.
// Every tile is the same size (fixed portrait shape, picture cropped to fill), whatever the original size.
// Click a tile for the whole picture full size. Display only: no buy or print buttons.
// Pictures, titles and order come from the admin (Shopify Studio → Gallery), saved in "global_gallery".
import { GALLERY_ART, GALLERY_COLLECTIONS } from './galleryArt';

export const GALLERY_DEFAULTS = {
  heading: 'Gallery',
  intro: 'Pop art by Justin, sorted into collections. Click any piece to see it full size.',
  ctaText: 'Art by Justin. Want a store that sells your art? That’s what Shopify Studio builds.',
  ctaLabel: 'See what Shopify Studio builds',
  ctaUrl: '/shopify-studio',
  collections: GALLERY_COLLECTIONS,
  items: GALLERY_ART,
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const slug = name => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Saved gallery (or the built-in one), with each collection's pieces in order. Pieces with no
// collection (or one that was removed) go in "More".
export function galleryData(saved) {
  const value = { ...GALLERY_DEFAULTS, ...(saved || {}) };
  const items = (Array.isArray(saved?.items) ? saved.items : GALLERY_DEFAULTS.items).filter(item => item?.image && !item.hidden);
  const names = (Array.isArray(saved?.collections) ? saved.collections : GALLERY_DEFAULTS.collections).filter(Boolean);
  const groups = names.map(name => ({ name, items: items.filter(item => item.collection === name) }));
  const loose = items.filter(item => !names.includes(item.collection));
  if (loose.length) groups.push({ name: 'More', items: loose });
  const shown = groups.filter(group => group.items.length);
  return { ...value, groups: shown, items: shown.flatMap(group => group.items) };
}

const STYLE = `<style>
.sg{padding:56px 0 72px}
.sg .sg-wrap{width:min(1200px,100% - 40px);margin-inline:auto}
.sg h1{margin:0 0 10px}
.sg .sg-intro{margin:0 0 22px;max-width:680px;opacity:.8}
.sg-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 30px}
.sg-chip{border:2px solid currentColor;background:transparent;color:inherit;padding:8px 14px;font:inherit;font-weight:700;font-size:.92rem;cursor:pointer;border-radius:0}
.sg-chip span{opacity:.6;font-weight:600;margin-left:4px}
.sg-chip.on{background:#16181d;color:#fff;border-color:#16181d}
.sg-set{margin:0 0 44px}
.sg-set[hidden]{display:none}
.sg-set h2{margin:0 0 16px;font-size:1.5rem}
.sg-set h2 small{font-size:.9rem;font-weight:500;opacity:.6;margin-left:8px}
.sg-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
@media(max-width:1000px){.sg-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){.sg-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
.sg-tile{margin:0}
.sg-tile button{display:block;width:100%;aspect-ratio:2/3;padding:0;border:0;background:#eee;cursor:zoom-in;overflow:hidden;border-radius:0}
.sg-tile img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .35s ease}
.sg-tile button:hover img,.sg-tile button:focus-visible img{transform:scale(1.04)}
.sg-tile figcaption{margin-top:8px;font-weight:600;font-size:.95rem}
.sg-cta{margin-top:48px;padding-top:28px;border-top:1px solid rgba(127,127,127,.3);display:flex;flex-wrap:wrap;gap:16px 24px;align-items:center;justify-content:space-between}
.sg-cta p{margin:0;font-size:1.1rem;font-weight:600;max-width:640px}
.sg-lb{position:fixed;inset:0;z-index:2147483600;background:rgba(8,8,10,.94);display:flex;align-items:center;justify-content:center;padding:56px 64px}
.sg-lb[hidden]{display:none}
.sg-lb figure{margin:0;display:flex;flex-direction:column;align-items:center;max-width:100%;max-height:100%}
.sg-lb img{max-width:100%;max-height:calc(100vh - 140px);object-fit:contain}
.sg-lb figcaption{color:#fff;margin-top:12px;text-align:center;font-weight:600}
.sg-lb figcaption em{display:block;font-style:normal;font-weight:400;opacity:.6;font-size:.85rem;margin-top:4px}
.sg-lb button{position:absolute;border:0;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;line-height:1;display:grid;place-items:center}
.sg-lb .sg-x{top:14px;right:14px;width:44px;height:44px;font-size:30px;border-radius:50%}
.sg-lb .sg-prev,.sg-lb .sg-next{top:50%;transform:translateY(-50%);width:48px;height:64px;font-size:40px;border-radius:6px}
.sg-lb .sg-prev{left:10px}.sg-lb .sg-next{right:10px}
@media(max-width:700px){.sg-lb{padding:56px 8px 24px}.sg-lb .sg-prev,.sg-lb .sg-next{top:auto;bottom:14px;transform:none;width:52px;height:44px}.sg-lb img{max-height:calc(100vh - 170px)}}
</style>`;

export function galleryHtml(data) {
  let n = -1;
  const tile = item => { n += 1; return `<figure class="sg-tile"><button type="button" data-sg="${n}" aria-label="Open ${esc(item.title || 'artwork')} full size"><img src="${esc(item.image)}" alt="${esc(item.title || 'Pop art by Justin DeMatteis')}" loading="${n < 8 ? 'eager' : 'lazy'}"></button>${item.title ? `<figcaption>${esc(item.title)}</figcaption>` : ''}</figure>`; };
  const chips = data.groups.length > 1
    ? `<div class="sg-chips" role="tablist"><button type="button" class="sg-chip on" data-sg-chip="">All<span>${data.items.length}</span></button>${data.groups.map(g => `<button type="button" class="sg-chip" data-sg-chip="${esc(slug(g.name))}">${esc(g.name)}<span>${g.items.length}</span></button>`).join('')}</div>`
    : '';
  return STYLE + `<section class="sg"><div class="sg-wrap">`
    + `<h1>${esc(data.heading)}</h1>${data.intro ? `<p class="sg-intro">${esc(data.intro)}</p>` : ''}${chips}`
    + data.groups.map(g => `<section class="sg-set" id="${esc(slug(g.name))}" data-sg-set="${esc(slug(g.name))}"><h2>${esc(g.name)}<small>${g.items.length} ${g.items.length === 1 ? 'piece' : 'pieces'}</small></h2><div class="sg-grid">${g.items.map(tile).join('')}</div></section>`).join('')
    + (data.ctaText ? `<div class="sg-cta"><p>${esc(data.ctaText)}</p>${data.ctaUrl ? `<a class="btn" href="${esc(data.ctaUrl)}">${esc(data.ctaLabel || 'Learn more')} →</a>` : ''}</div>` : '')
    + `</div></section>`
    + `<div class="sg-lb" hidden role="dialog" aria-modal="true" aria-label="Artwork"><button type="button" class="sg-x" aria-label="Close">×</button><button type="button" class="sg-prev" aria-label="Previous">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="sg-next" aria-label="Next">›</button></div>`;
}

// Full-size viewer: arrows / swipe to move, Esc or × to close.
export function wireGallery(root, items) {
  const box = root?.querySelector('.sg-lb');
  if (!box || !items.length) return () => {};
  const img = box.querySelector('img');
  const cap = box.querySelector('figcaption');
  let at = -1; let startX = null; let overflow = '';
  // Arrows move through the pieces you can see (the chosen collection, or all of them).
  const visible = () => [...root.querySelectorAll('.sg-set:not([hidden]) [data-sg]')].map(b => Number(b.dataset.sg));
  const step = by => { const list = visible(); const pos = list.indexOf(at); show(list[(pos + by + list.length) % list.length]); };
  const show = i => {
    at = i;
    const list = visible();
    img.src = items[at].image; img.alt = items[at].title || 'Artwork';
    cap.innerHTML = `${esc(items[at].title || '')}<em>${esc(items[at].collection || '')}${items[at].collection ? ' · ' : ''}${list.indexOf(at) + 1} / ${list.length}</em>`;
    if (box.hidden) { box.hidden = false; overflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
  };
  const close = () => { if (box.hidden) return; box.hidden = true; document.body.style.overflow = overflow; at = -1; };
  const pick = key => {
    root.querySelectorAll('[data-sg-chip]').forEach(c => c.classList.toggle('on', c.dataset.sgChip === key));
    root.querySelectorAll('[data-sg-set]').forEach(set => { set.hidden = !!key && set.dataset.sgSet !== key; });
    history.replaceState(history.state, '', key ? `#${key}` : window.location.pathname);
  };
  const first = window.location.hash.slice(1);
  if (first && root.querySelector(`[data-sg-chip="${CSS.escape(first)}"]`)) pick(first);
  const onClick = e => {
    const chip = e.target.closest('[data-sg-chip]');
    if (chip) { pick(chip.dataset.sgChip); return; }
    const tile = e.target.closest('[data-sg]');
    if (tile) { show(Number(tile.dataset.sg)); return; }
    if (e.target.closest('.sg-x') || e.target === box) close();
    else if (e.target.closest('.sg-next')) step(1);
    else if (e.target.closest('.sg-prev')) step(-1);
  };
  const onKey = e => {
    if (at < 0) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };
  const onStart = e => { startX = e.touches[0].clientX; };
  const onEnd = e => { if (startX == null) return; const dx = e.changedTouches[0].clientX - startX; startX = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  box.addEventListener('touchstart', onStart, { passive: true });
  box.addEventListener('touchend', onEnd);
  return () => { close(); root.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); box.removeEventListener('touchstart', onStart); box.removeEventListener('touchend', onEnd); };
}
