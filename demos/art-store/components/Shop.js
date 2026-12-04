'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { COLLECTIONS, MATERIALS, inShape, materialOf, money, money0, sizeLabel } from '@/lib/store';
import { fromPrice, priceOf, useShop } from '@/lib/useShop';
import { DESCRIPTIONS } from '@/lib/descriptions';
import { useCart } from './CartProvider';

// ---------- header ----------

function SearchInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState('');
  useEffect(() => { setQ(params.get('q') || ''); }, [params]);
  return (
    <form className="search" role="search" onSubmit={e => { e.preventDefault(); const t = q.trim(); router.push(t ? `/collections/all?q=${encodeURIComponent(t)}` : '/collections/all'); }}>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search prints" aria-label="Search prints"/>
      <button aria-label="Search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
    </form>
  );
}
export function SearchForm() {
  return <Suspense fallback={<form className="search"><input placeholder="Search prints" aria-label="Search prints"/></form>}><SearchInner/></Suspense>;
}

// Collections in the menu: only ones with prints for sale.
export function MainNav() {
  const shop = useShop();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const live = COLLECTIONS.filter(c => shop.products.some(p => p.collection === c.name));
  const on = href => (path === href ? 'on' : '');
  return <>
    <button type="button" className="menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><span/><span/><span/></button>
    <nav className={`mainnav ${open ? 'open' : ''}`} aria-label="Shop">
      <Link href="/collections" className={on('/collections')}>All collections</Link>
      {live.map(c => <Link key={c.slug} href={`/collections/${c.slug}`} className={on(`/collections/${c.slug}`)}>{c.name}</Link>)}
      <Link href="/#sizes">Sizes &amp; prices</Link>
    </nav>
  </>;
}

export function DemoBar() {
  // Always on: this is a sample store, not a real shop.
  return (
    <div className="sample-bar" role="note"><div className="wrap">
      <p><b>This is a sample store, not a real shop.</b> Built by Justin DeMatteis Shopify Studio to show what your store could look like. You can&apos;t buy anything here.</p>
      <span className="sample-bar-btns">
        <a className="sample-btn" href="/shopify-studio#audit">Get a free store review</a>
        <a className="sample-btn sample-btn-2" href="/contact">Ask for a quote</a>
      </span>
    </div></div>
  );
}

// ---------- cards & grids ----------

export function ProductCard({ p, shop }) {
  return (
    <Link className={`card${p.landscape ? ' land' : ''}`} href={`/products/${p.slug}`}>
      <div className="im"><img src={p.image} alt={p.title} loading="lazy"/></div>
      <div className="bd">
        <div className="nm">{p.title}</div>
        <div className="pr">From {money0(fromPrice(shop))}</div>
      </div>
    </Link>
  );
}

function GridInner({ collection, title, intro }) {
  const shop = useShop();
  const q = String(useSearchParams().get('q') || '').trim();
  const [sort, setSort] = useState('feat');
  const items = useMemo(() => {
    let list = shop.products.filter(p => !collection || p.collection === collection);
    if (q) list = list.filter(p => `${p.title} ${p.collection}`.toLowerCase().includes(q.toLowerCase()));
    if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'za') list = [...list].sort((a, b) => b.title.localeCompare(a.title));
    return list;
  }, [shop, collection, q, sort]);
  const live = COLLECTIONS.filter(c => shop.products.some(p => p.collection === c.name));
  return (
    <div className="wrap listing">
      <aside className="side" aria-label="Collections">
        <h2>Collections</h2>
        <Link href="/collections">All collections</Link>
        {live.map(c => <Link key={c.slug} href={`/collections/${c.slug}`} className={collection === c.name ? 'on' : ''}>{c.name} <span>{shop.products.filter(p => p.collection === c.name).length}</span></Link>)}
      </aside>
      <div>
        <div className="toolbar">
          <div><h1>{q ? `Search: “${q}”` : title}</h1><p className="count-note">{items.length} print{items.length === 1 ? '' : 's'}{intro ? ` · ${intro}` : ''}</p></div>
          <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="feat">Featured</option><option value="az">Title A–Z</option><option value="za">Title Z–A</option>
          </select>
        </div>
        <div className="cards">{items.length ? items.map(p => <ProductCard key={p.slug} p={p} shop={shop}/>) : <p>No prints here yet.</p>}</div>
      </div>
    </div>
  );
}
export function ProductGrid(props) {
  return <Suspense fallback={<div className="wrap" style={{ minHeight: 500 }}/>}><GridInner {...props}/></Suspense>;
}

export function FeaturedGrid({ limit = 8 }) {
  const shop = useShop();
  return <div className="cards">{shop.products.slice(0, limit).map(p => <ProductCard key={p.slug} p={p} shop={shop}/>)}</div>;
}

export function CollectionTiles() {
  const shop = useShop();
  const live = COLLECTIONS.map(c => ({ ...c, items: shop.products.filter(p => p.collection === c.name) })).filter(c => c.items.length);
  return <div className="tiles">{live.map(c => (
    <Link key={c.slug} className="tile" href={`/collections/${c.slug}`}>
      <div className="im"><img src={c.items[0].image} alt="" loading="lazy"/></div>
      <div className="bd"><b>{c.name}</b><span>{c.items.length} print{c.items.length === 1 ? '' : 's'} →</span></div>
    </Link>
  ))}</div>;
}

export function SizeTable() {
  const shop = useShop();
  return <table className="sizes">
    <thead><tr><th>Size</th><th>Material</th><th>Price</th></tr></thead>
    <tbody>{shop.sizes.map(s => <tr key={s.key}><td><b>{s.key}</b> {s.size}</td><td>{materialOf(s).label} ({materialOf(s).note})</td><td>{money0(s.price)}</td></tr>)}</tbody>
  </table>;
}

// ---------- product page ----------

function Viewer({ images, alt, index, setIndex, onClose }) {
  const n = images.length;
  const show = i => setIndex(((i % n) + n) % n);
  useEffect(() => {
    const key = e => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') show(index + 1); if (e.key === 'ArrowLeft') show(index - 1); };
    window.addEventListener('keydown', key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = overflow; };
  });
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <button type="button" className="viewer-x" onClick={onClose} aria-label="Close">×</button>
      <img src={images[index]} alt={alt} onClick={e => e.stopPropagation()}/>
      {n > 1 ? <>
        <button type="button" className="viewer-nav prev" onClick={e => { e.stopPropagation(); show(index - 1); }} aria-label="Previous picture">‹</button>
        <button type="button" className="viewer-nav next" onClick={e => { e.stopPropagation(); show(index + 1); }} aria-label="Next picture">›</button>
      </> : null}
    </div>
  );
}

function Fold({ title, children, open = false }) {
  return <details className="fold" open={open}><summary>{title}</summary><div>{children}</div></details>;
}

export function ProductClient({ p: piece }) {
  const [shape, setShape] = useState('tall');
  const p = inShape(piece, shape);
  const shop = useShop();
  const cart = useCart();
    // The framed-on-a-wall picture first, then the art itself, then any room photos.
  const pics = [{ src: p.image, wall: true }, { src: p.image }, ...p.rooms.map(src => ({ src }))];
  const [pic, setPic] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [size, setSize] = useState('L');
  const [qty, setQty] = useState(1);
  const touch = useRef(null);
  const forSale = shop.products.some(x => x.slug === p.slug);
  const price = priceOf(shop, size);
  const mat = materialOf(shop.sizes.find(s => s.key === size));
  const add = () => {
    cart.add({ slug: p.slug, size, material: mat.key, qty, ...(piece.wide ? { shape } : {}) });
    cart.toast(`${p.title} added to your cart `, { href: '/cart', label: 'View cart' });
  };
  const show = i => setPic(((i % pics.length) + pics.length) % pics.length);
  const zoomable = pics.filter(x => !x.wall).map(x => x.src);

  return (
    <div className="wrap pdp">
      {zoom !== false ? createPortal(<Viewer images={zoomable} alt={p.title} index={zoom} setIndex={setZoom} onClose={() => setZoom(false)}/>, document.body) : null}
      <div className="gallery">
        <div className={`main${p.landscape ? ' land' : ''}`}
          onTouchStart={e => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={e => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) show(pic + (dx < 0 ? 1 : -1)); touch.current = null; }}>
          {pics[pic].wall
            ? <div className={`wall${p.landscape ? ' land' : ''}`}><div className="frame"><img src={p.image} alt={`${p.title} on a wall`}/></div></div>
            : <img src={pics[pic].src} alt={p.title} onClick={() => setZoom(Math.max(0, zoomable.indexOf(pics[pic].src)))} className="zoomable"/>}
          {pics.length > 1 ? <>
            <button type="button" className="gnav prev" onClick={() => show(pic - 1)} aria-label="Previous picture">‹</button>
            <button type="button" className="gnav next" onClick={() => show(pic + 1)} aria-label="Next picture">›</button>
          </> : null}
        </div>
        <div className="thumbs">{pics.map((x, i) => (
          <button type="button" key={i} className={i === pic ? 'on' : ''} onClick={() => setPic(i)} aria-label={x.wall ? 'On a wall' : `Picture ${i + 1}`}>
            {x.wall ? <span className={`wall mini${p.landscape ? ' land' : ''}`}><span className="frame"><img src={p.image} alt=""/></span></span> : <img src={x.src} alt=""/>}
          </button>
        ))}</div>
      </div>

      <div className="info info-head">
        <h1>{p.title}</h1>
        <div className="sku">{p.collection}</div>
        <div className="price">{money(price)} <small>{materialOf(shop.sizes.find(s => s.key === size)).label}</small></div>
        <div className="tiers">
          {shop.sizes.map(s => <button type="button" key={s.key} className={size === s.key ? 'on' : ''} onClick={() => setSize(s.key)}>{sizeLabel(s, p)}<b>{money0(s.price)}</b><small>{materialOf(s).label}</small></button>)}
        </div>
        {!forSale && shop.ready ? <p className="note">This piece isn&apos;t available as a print yet.</p> : null}
      </div>

      <div className="info info-top">
        {DESCRIPTIONS[piece.slug] ? <p className="desc">{DESCRIPTIONS[piece.slug]}</p> : null}
        <h2 className="h4">Specifications</h2>
        <table className="specs"><tbody>
          <tr><td>Sizes</td><td>{shop.sizes.map(s => sizeLabel(s, p)).join(' · ')}</td></tr>
          {MATERIALS.map(m => <tr key={m.key}><td>{m.label}</td><td>{m.note}: {shop.sizes.filter(s => s.material === m.key).map(s => sizeLabel(s, p)).join(', ')}</td></tr>)}
          {piece.wide ? <tr><td>Shapes</td><td>Tall or Wide</td></tr> : null}
          <tr><td>Collection</td><td>{p.collection}</td></tr>
        </tbody></table>
      </div>

      <aside className="buybox">
        <div className="bp">{money(price)}</div>
        <div className="field">
          <label htmlFor="pick-size">Size</label>
          <select id="pick-size" value={size} onChange={e => setSize(e.target.value)}>
            {shop.sizes.map(s => <option key={s.key} value={s.key}>{s.key} · {sizeLabel(s, p)} · {materialOf(s).label} · {money0(s.price)}</option>)}
          </select>
        </div>
        {piece.wide ? <div className="field">
          <label htmlFor="pick-shape">Shape</label>
          <select id="pick-shape" value={shape} onChange={e => { setShape(e.target.value); setPic(0); }}>
            <option value="tall">Tall</option><option value="wide">Wide</option>
          </select>
        </div> : null}
        <div className="field">
          <label>Quantity</label>
          <div className="qty" role="group" aria-label="Quantity">
            <button type="button" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="One less">−</button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty(q => Math.min(20, q + 1))} aria-label="One more">+</button>
          </div>
        </div>
        <div className="lines">
          <div><span>Price</span><span>{money(price)} × {qty}</span></div>
          <div><span>Material</span><span>{mat.label} ({mat.note})</span></div>
          <div className="est"><span>Total</span><span>{money(price * qty)}</span></div>
        </div>
        <button type="button" className="btn block" onClick={add} disabled={!forSale}>Add to Cart</button>
        <Link className="btn ghost block" href="/cart">View Cart</Link>
      </aside>
    </div>
  );
}

export function MorePrints({ p }) {
  const shop = useShop();
  const more = shop.products.filter(x => x.slug !== p.slug && x.collection === p.collection).concat(shop.products.filter(x => x.collection !== p.collection)).slice(0, 4);
  if (!more.length) return null;
  return <section className="section"><div className="wrap"><h2 className="sec-title">You may also like</h2><div className="cards">{more.map(x => <ProductCard key={x.slug} p={x} shop={shop}/>)}</div></div></section>;
}

// ---------- cart ----------

export function CartPage({ products }) {
  const shop = useShop();
  const cart = useCart();
  const [done, setDone] = useState(false);
  const bySlug = Object.fromEntries(products.map(p => [p.slug, p]));
  const rows = cart.lines.map((l, index) => {
    const base = bySlug[l.slug];
    if (!base) return null;
    const p = inShape(base, l.shape);
    const s = shop.sizes.find(x => x.key === l.size) || shop.sizes[0];
    const m = materialOf(s);
    const each = priceOf(shop, s.key);
    return { index, l, p, s, m, each, total: each * l.qty };
  }).filter(Boolean);
  const subtotal = rows.reduce((a, r) => a + r.total, 0);

  if (done) return <div className="wrap narrow"><div className="empty">
    <h1>Thanks! That&apos;s the end of the demo.</h1>
    <p>This is a Shopify Studio demo store, so nothing was charged or ordered. On a real store this goes to a secure Shopify checkout.</p>
    <a className="btn" href="/shopify-studio#audit">Want a store like this? Get a free store review</a>
    <p style={{ marginTop: 18 }}><Link href="/collections">Keep browsing</Link></p>
  </div></div>;
  if (!cart.ready) return <div className="wrap" style={{ minHeight: 300 }}/>;
  if (!rows.length) return <div className="wrap narrow"><div className="empty">
    <h1>Your cart is empty</h1>
    <Link className="btn" href="/collections">Shop collections</Link>
  </div></div>;

  return (
    <div className="wrap cart">
      <div>
        <h1>Your cart</h1>
        {rows.map(r => (
          <div className="line" key={r.index}>
            <Link href={`/products/${r.p.slug}`} className="th"><img src={r.p.image} alt=""/></Link>
            <div className="info">
              <Link href={`/products/${r.p.slug}`}><b>{r.p.title}</b></Link>
              <span>{r.s.key} · {sizeLabel(r.s, r.p)}{r.l.shape === 'wide' ? ' (wide)' : ''} · {r.m.label}</span>
              <span>{money(r.each)} each</span>
              <button type="button" className="rm" onClick={() => cart.remove(r.index)}>Remove</button>
            </div>
            <div className="qty" role="group" aria-label="Quantity">
              <button type="button" onClick={() => cart.update(r.index, { qty: Math.max(1, r.l.qty - 1) })} aria-label="One less">−</button>
              <span>{r.l.qty}</span>
              <button type="button" onClick={() => cart.update(r.index, { qty: Math.min(20, r.l.qty + 1) })} aria-label="One more">+</button>
            </div>
            <b className="tot">{money(r.total)}</b>
          </div>
        ))}
      </div>
      <aside className="summary">
        <h2>Order summary</h2>
        <div className="row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="row big"><span>Total</span><span>{money(subtotal)} <small>CAD</small></span></div>
        <button type="button" className="btn block" onClick={() => { cart.clear(); setDone(true); window.scrollTo(0, 0); }}>Check out</button>
        <p className="fine">Demo store: nothing is charged.</p>
      </aside>
    </div>
  );
}
