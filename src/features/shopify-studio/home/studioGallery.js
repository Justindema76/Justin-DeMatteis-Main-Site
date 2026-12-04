// Shopify Studio gallery (/shopify-studio/gallery): Justin's art in the Studio header, menu and footer.
// Every tile is the same size (fixed portrait shape, picture cropped to fill), whatever the original size.
// Click a tile for the whole picture full size. Display only: no buy or print buttons.
// Pictures, titles and order come from the admin (Shopify Studio → Gallery), saved in "global_gallery".
const art = (file, title) => ({ image: `/shopify-studio/gallery/${file}.webp`, title });
export const GALLERY_DEFAULTS = {
  heading: 'Gallery',
  intro: 'Pop art by Justin. Click any piece to see it full size.',
  ctaText: 'Art by Justin. Want a store that sells your art? That’s what Shopify Studio builds.',
  ctaLabel: 'See what Shopify Studio builds',
  ctaUrl: '/shopify-studio',
  items: [
    art('art-51', 'Happy Hour Wink'), art('art-57', 'Kiss Me Diner'), art('art-53', 'Jukebox Diner'),
    art('art-56', 'I Will Love You Forever'), art('art-52', 'Happy Hour'), art('art-54', 'Bam!'),
    art('art-58', 'Kiss Me'), art('art-55', 'Pop! Boom!'), art('art-45', 'Pow Bam Wow'),
    art('art-48', 'Pin-Up Pop'), art('art-50', 'Pink Glow'),
  ],
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function galleryData(saved) {
  const value = { ...GALLERY_DEFAULTS, ...(saved || {}) };
  const items = (Array.isArray(saved?.items) ? saved.items : GALLERY_DEFAULTS.items).filter(item => item?.image && !item.hidden);
  return { ...value, items };
}

const STYLE = `<style>
.sg{padding:56px 0 72px}
.sg .sg-wrap{width:min(1200px,100% - 40px);margin-inline:auto}
.sg h1{margin:0 0 10px}
.sg .sg-intro{margin:0 0 28px;max-width:680px;opacity:.8}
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
  const { items } = data;
  return STYLE + `<section class="sg"><div class="sg-wrap">`
    + `<h1>${esc(data.heading)}</h1>${data.intro ? `<p class="sg-intro">${esc(data.intro)}</p>` : ''}`
    + `<div class="sg-grid">${items.map((item, i) => `<figure class="sg-tile"><button type="button" data-sg="${i}" aria-label="Open ${esc(item.title || 'artwork')} full size"><img src="${esc(item.image)}" alt="${esc(item.title || 'Pop art by Justin DeMatteis')}" loading="${i < 8 ? 'eager' : 'lazy'}"></button>${item.title ? `<figcaption>${esc(item.title)}</figcaption>` : ''}</figure>`).join('')}</div>`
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
  const show = i => {
    at = (i + items.length) % items.length;
    img.src = items[at].image; img.alt = items[at].title || 'Artwork';
    cap.innerHTML = `${esc(items[at].title || '')}<em>${at + 1} / ${items.length}</em>`;
    if (box.hidden) { box.hidden = false; overflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
  };
  const close = () => { if (box.hidden) return; box.hidden = true; document.body.style.overflow = overflow; at = -1; };
  const onClick = e => {
    const tile = e.target.closest('[data-sg]');
    if (tile) { show(Number(tile.dataset.sg)); return; }
    if (e.target.closest('.sg-x') || e.target === box) close();
    else if (e.target.closest('.sg-next')) show(at + 1);
    else if (e.target.closest('.sg-prev')) show(at - 1);
  };
  const onKey = e => {
    if (at < 0) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  };
  const onStart = e => { startX = e.touches[0].clientX; };
  const onEnd = e => { if (startX == null) return; const dx = e.changedTouches[0].clientX - startX; startX = null; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  box.addEventListener('touchstart', onStart, { passive: true });
  box.addEventListener('touchend', onEnd);
  return () => { close(); root.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); box.removeEventListener('touchstart', onStart); box.removeEventListener('touchend', onEnd); };
}
