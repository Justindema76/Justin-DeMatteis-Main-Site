'use client';

// Home page, set up like the Rent & Rally home: banner slider with a featured-piece badge, icon strip,
// collections, featured prints, how it works, Art Print vs Panel, and room photos. Facts only.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BASE, COLLECTIONS, MATERIALS, PRODUCTS, SIZES, money0 } from '@/lib/store';
import { fromPrice, useShop } from '@/lib/useShop';
import { CollectionTiles, ProductCard } from './Shop';

const bySlug = slug => PRODUCTS.find(p => p.slug === slug);
const col = name => COLLECTIONS.find(c => c.name === name);

const SLIDES = [
  { kicker: 'Americana Pop', title: ['Pop art for', 'loud walls.'], text: 'Drive-ins, chrome and comic-book bursts. Tall and wide versions on select pieces.', image: `${BASE}/hero/drive-in-pop-v1.webp`, piece: 'pop-boom', collection: 'Americana Pop' },
  { kicker: '50s', title: ['Neon nights,', 'chrome diners.'], text: 'A 50s drive-in at dusk, printed up to 48 × 96 in.', image: `${BASE}/art/mearles-drive-in-wide-v1.webp`, piece: 'mearle-s-drive-in', collection: '50s' },
  { kicker: 'Neon Lips', title: ['Hot pink,', 'deep black.'], text: 'Glossy lips in bold black line work, in three crops.', image: `${BASE}/art/neon-kiss-wide-v1.webp`, piece: 'neon-kiss', collection: 'Neon Lips' },
];

const Icon = ({ k }) => ({
  size: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18"/><path d="M3 9h6M9 3v6M15 21v-6h6"/></svg>,
  paper: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2h9l3 3v17H6z"/><path d="M15 2v4h3"/></svg>,
  shape: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="8" height="14"/><rect x="13" y="8" width="8" height="8"/></svg>,
  grid: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
}[k]);

function Slider() {
  const shop = useShop();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => setI(n => (n + 1) % SLIDES.length), 7000);
    return () => clearTimeout(t);
  }, [i, paused]);
  const s = SLIDES[i];
  const p = bySlug(s.piece);
  const c = col(s.collection);
  return (
    <section className="hero">
      {/* blurred copy behind for colour only; the art itself is shown whole on the right, same box every slide */}
      <div className="hero-bg" style={{ backgroundImage: `url(${s.image})` }}/>
      <div className="wrap">
        <div className="hero-copy">
          <span className="hero-kick">{s.kicker}</span>
          <h1>{s.title[0]}<br/><em>{s.title[1]}</em></h1>
          <p className="lead">{s.text}</p>
          <div className="hero-btns">
            {p ? <Link className="btn" href={`/products/${p.slug}`}>See {p.title}</Link> : null}
            {c ? <Link className="btn ghost" href={`/collections/${c.slug}`}>Shop {c.name}</Link> : null}
          </div>
          <div className="hero-dots">
            <button type="button" aria-label="Previous slide" onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)}>‹</button>
            {SLIDES.map((x, n) => <button type="button" key={n} className={`dot ${n === i ? 'on' : ''}`} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)}/>)}
            <button type="button" aria-label="Next slide" onClick={() => setI((i + 1) % SLIDES.length)}>›</button>
            <button type="button" aria-label={paused ? 'Play slides' : 'Pause slides'} onClick={() => setPaused(v => !v)}>{paused ? '▶' : '❚❚'}</button>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-pic"><img src={s.image} alt={p ? p.title : s.kicker}/></div>
          {p ? <Link className="hero-badge" href={`/products/${p.slug}`}><b>{p.title}</b><span>From {money0(fromPrice(shop))}</span></Link> : null}
        </div>
      </div>
    </section>
  );
}

function Featured() {
  const shop = useShop();
  // One piece from each collection, in collection order.
  const picks = COLLECTIONS.map(c => shop.products.find(p => p.collection === c.name)).filter(Boolean);
  return <div className="cards">{picks.slice(0, 8).map(p => <ProductCard key={p.slug} p={p} shop={shop}/>)}</div>;
}

export default function Home() {
  const shop = useShop();
  const live = COLLECTIONS.filter(c => shop.products.some(p => p.collection === c.name)).length;
  return <>
    <Slider/>

    <div className="usp"><div className="wrap">
      <div><Icon k="size"/><span><b>4 sizes</b>22 × 28 in to 48 × 96 in</span></div>
      <div><Icon k="paper"/><span><b>Art Print or Panel</b>Artists Paper or 1/4&quot; Bubble X</span></div>
      <div><Icon k="shape"/><span><b>Tall or Wide</b>On select prints</span></div>
      <div><Icon k="grid"/><span><b>{live} collections</b>From {money0(fromPrice(shop))}</span></div>
    </div></div>

    <section className="section"><div className="wrap">
      <div className="sec-head"><h2 className="sec-title">Shop by Collection</h2><Link href="/collections" className="more">All collections →</Link></div>
      <CollectionTiles/>
    </div></section>

    <section className="section soft"><div className="wrap">
      <div className="sec-head"><h2 className="sec-title">Featured Prints</h2><Link href="/collections" className="more">Browse collections →</Link></div>
      <Featured/>
    </div></section>

    <section className="section"><div className="wrap">
      <h2 className="sec-title">How It Works</h2>
      <div className="steps">
        <div><i>1</i><b>Pick a print</b><p>Browse the collections and open any piece.</p></div>
        <div><i>2</i><b>Choose a size</b><p>22 × 28, 24 × 36, 32 × 48 or 48 × 96 in.</p></div>
        <div><i>3</i><b>Choose a shape</b><p>Tall or Wide, where a piece has both.</p></div>
        <div><i>4</i><b>Add to cart</b><p>Check out when you&apos;re ready.</p></div>
      </div>
    </div></section>

    <section className="section soft" id="sizes"><div className="wrap">
      <div className="sec-head"><h2 className="sec-title">Art Print or Panel</h2><span className="sec-note">Prices in CAD</span></div>
      <div className="finish">
        {MATERIALS.map(m => {
          const rows = SIZES.filter(s => s.material === m.key).map(s => shop.sizes.find(x => x.key === s.key) || s);
          const sample = bySlug(m.key === 'paper' ? 'wide-eyes' : 'pop-boom') || PRODUCTS[0];
          return <div key={m.key} className={`finish-card ${m.key}`}>
            <div className="finish-pic"><div className="finish-frame"><img src={sample.image} alt={`${m.label} example`} loading="lazy"/></div></div>
            <div className="finish-body">
              <h3>{m.label}</h3>
              <p>{m.note}</p>
              <div className="finish-sizes">{rows.map(r => <div key={r.key}><small>{r.key}</small><span>{r.size}</span><b>{money0(r.price)}</b></div>)}</div>
              <Link className="btn" href="/collections">Shop {m.label === 'Panel' ? 'Panels' : 'Art Prints'}</Link>
            </div>
          </div>;
        })}
      </div>
    </div></section>

  </>;
}
