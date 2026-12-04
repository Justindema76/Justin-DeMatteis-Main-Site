import { useEffect, useState } from 'react';
import './biz.css';

// Homepage banner that shows off Shopify Studio, the demo stores and the software I built.
// Each slide uses that store's own colours and shows the real store, in full colour.
// Links are full page loads (the demo stores are separate static sites).
const SLIDES = [
  {
    key: 'studio', tag: 'Shopify Studio', title: ['One store.', 'Eight decades of style.'],
    text: 'Custom Shopify stores for independent retailers. Pick a decade style and I build it around your shop.',
    url: '/shopify-studio', button: 'Explore Shopify Studio',
    shot: '/img/showcase/studio-home-v1.jpg',
  },
  {
    key: 'art', tag: 'Demo store · Art prints', title: ['Pop art for', 'loud walls.'],
    text: 'A full working art print store: collections, search, sizes, product pages and a cart.',
    url: '/shopify-studio/art-store', button: 'Visit the Art store',
    shot: '/img/showcase/art-store-home-v1.jpg',
  },
  {
    key: 'rr', tag: 'Demo store · Event rentals', title: ['Rent & Rally', 'rentals that stop traffic.'],
    text: 'A full working rental store: categories, packages, quote requests and a shop for buying.',
    url: '/shopify-studio/rent-and-rally', button: 'Visit Rent & Rally',
    shot: '/img/showcase/rent-and-rally-home-v1.jpg',
  },
  {
    key: 'jill', tag: 'Client project · Shopify', title: ['Jill & The Beanstalk', 'store redesign.'],
    text: 'A Toronto kids\' shop moved from a free theme to a custom Shopify store with custom retail features.',
    url: '/shopify-studio/case-study', button: 'Read the case study',
    shot: '/shopify-studio/img/case/s1-home-top.webp',
  },
  {
    key: 'wheels', tag: 'Professional work · Adobe Commerce', title: ["Wheel's Automotive", 'the whole website.'],
    text: 'A full B2B e-commerce site for dealership supplies: catalogue, search, custom products and digital marketing.',
    url: '/work/wheels-automotive', button: 'See the Wheels case study',
    shot: '/img/showcase/wheels-site-v1.jpg',
  },
  {
    key: 'jci', tag: 'Own product · Shopify app', title: ['JustConsignIn', 'consignment software.'],
    text: 'Consignor intake, one-of-a-kind inventory, sales and payouts, connected to Shopify.',
    url: '/ai-development/justconsignin', button: 'Explore JustConsignIn',
    shot: 'https://nowsajdmbpxvlvrhopjg.supabase.co/storage/v1/object/public/blog-images/1788837990322-ChatGPT-Image-Sep-5-2026-10_51_23-PM.png',
  },
];

export default function DemoStoresBanner() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => setI(n => (n + 1) % SLIDES.length), 7000);
    return () => clearTimeout(t);
  }, [i, paused]);
  const go = n => setI((n + SLIDES.length) % SLIDES.length);

  return <div className="biz"><section className="show" aria-label="My work">
    {/* The homepage's main heading (the banner is the top of the page). */}
    <h1 className="show-h1">Justin DeMatteis: web development, e-commerce and custom software in Hamilton, Ontario</h1>
    {SLIDES.map((s, n) => <div key={s.key} className={`show-slide show-${s.key}${n === i ? ' on' : ''}`} aria-hidden={n !== i}>
      <div className="biz-wrap show-grid">
        <div className="show-text">
          <span className="show-tag">{s.tag}</span>
          <h2>{s.title[0]}<br /><em>{s.title[1]}</em></h2>
          <p>{s.text}</p>
          <div className="show-actions">
            <a className="show-btn" href={s.url} tabIndex={n === i ? 0 : -1}>{s.button} →</a>
            <a className="show-btn show-btn-2" href="/work" tabIndex={n === i ? 0 : -1}>See all my work</a>
          </div>
        </div>
        <a className="show-frame" href={s.url} tabIndex={-1} aria-label={s.button}>
          <span className="show-bar"><i /><i /><i /></span>
          <img src={s.shot} alt={`${s.title.join(' ')}: screenshot`} loading={n ? 'lazy' : 'eager'} />
        </a>
      </div>
    </div>)}
    <div className="biz-wrap show-controls">
      <button type="button" aria-label="Previous" onClick={() => go(i - 1)}>‹</button>
      {SLIDES.map((s, n) => <button type="button" key={s.key} className={`show-dot${n === i ? ' on' : ''}`} aria-label={`Show ${s.button}`} onClick={() => go(n)} />)}
      <button type="button" aria-label="Next" onClick={() => go(i + 1)}>›</button>
      <button type="button" aria-label={paused ? 'Play' : 'Pause'} onClick={() => setPaused(v => !v)}>{paused ? '▶' : '❚❚'}</button>
    </div>
  </section></div>;
}
