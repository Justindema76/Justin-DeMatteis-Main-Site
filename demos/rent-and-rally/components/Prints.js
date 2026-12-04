'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { fromPrice, printPrice, usePrintShop } from '@/lib/printShop';
import { money, money0 } from './rrBlocks';
import { useQuote } from './QuoteProvider';

// Nav link: only there while Art prints are switched on.
export function PrintsNavLink({ className = '' }) {
  const shop = usePrintShop();
  if (!shop.on || !shop.items.length) return null;
  return <Link href="/prints" className={className}>Art Prints</Link>;
}

function PreviewNote({ shop }) {
  return shop.preview ? <div className="wrap"><p className="prints-preview">Preview only: Art prints are switched off on the live site. Turn them on in the admin (Shopify Studio → Gallery → Art prints).</p></div> : null;
}

function Off() {
  return <div className="wrap" style={{ paddingBottom: 50 }}><div className="empty">
    <h1 style={{ fontSize: 26, marginBottom: 10 }}>Art prints are coming soon</h1>
    <p>Rent or buy event gear in the meantime.</p>
    <Link className="btn btn-red" href="/rentals">Browse Rentals</Link> <Link className="btn btn-line" href="/shop">Shop (buy &amp; keep)</Link>
  </div></div>;
}

export function PrintCard({ item, shop }) {
  return (
    <Link className="card print-card" href={`/print?p=${item.slug}`}>
      <div className="im"><img src={item.image} alt={item.title} loading="lazy"/></div>
      <div className="bd">
        <div className="sku">{item.collection || 'Art print'}</div>
        <div className="nm">{item.title}</div>
        <div className="from">Buy &amp; keep</div>
        <div className="pr"><b>{money0(fromPrice(shop))} <small>and up</small></b><span className="arrow">→</span></div>
      </div>
    </Link>
  );
}

// /prints: the whole collection, grouped like the Gallery.
export function PrintsPage() {
  const shop = usePrintShop();
  const [group, setGroup] = useState('');
  if (!shop.ready) return <div className="wrap" style={{ minHeight: 400 }}/>;
  if (!shop.on || !shop.items.length) return <><div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>Art Prints</div><Off/></>;
  const groups = [...new Set(shop.items.map(i => i.collection).filter(Boolean))];
  const items = group ? shop.items.filter(i => i.collection === group) : shop.items;
  return <>
    <PreviewNote shop={shop}/>
    <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span><Link href="/shop">Shop</Link><span>›</span>Art Prints</div>
    <div className="wrap prints-head">
      <div className="toolbar"><div><h1>{shop.heading}</h1><div className="count-note">{items.length} print{items.length === 1 ? '' : 's'} · from {money0(fromPrice(shop))}</div></div></div>
      <p className="seo-copy">{shop.intro}</p>
      {groups.length > 1 ? <div className="prints-chips">
        <button type="button" className={!group ? 'on' : ''} onClick={() => setGroup('')}>All</button>
        {groups.map(g => <button type="button" key={g} className={group === g ? 'on' : ''} onClick={() => setGroup(g)}>{g}</button>)}
      </div> : null}
      <div className="cards prints-cards">{items.map(i => <PrintCard key={i.slug} item={i} shop={shop}/>)}</div>
      <div className="prints-sizes">
        <h2 className="h4">Sizes &amp; prices</h2>
        <table className="specs"><thead><tr><th>Size</th>{shop.finishes.map(f => <th key={f.key}>{f.label}</th>)}</tr></thead>
          <tbody>{shop.sizes.map(s => <tr key={s.size}><td>{s.size}</td>{shop.finishes.map(f => <td key={f.key}>{money0(Number(s[f.key]) || 0)}</td>)}</tr>)}</tbody></table>
      </div>
    </div>
  </>;
}

function PrintInner() {
  const shop = usePrintShop();
  const slug = useSearchParams().get('p') || '';
  const quote = useQuote();
  const [size, setSize] = useState(0);
  const [finish, setFinish] = useState('paper');
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState(false);
  const item = shop.items.find(i => i.slug === slug);
  useEffect(() => { if (item) document.title = `${item.title} Art Print | Rent & Rally`; }, [item]);
  if (!shop.ready) return <div className="wrap" style={{ minHeight: 400 }}/>;
  if (!shop.on || !item) return <><div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>Art Prints</div><Off/></>;
  const fin = shop.finishes.find(f => f.key === finish) || shop.finishes[0];
  const price = printPrice(shop, size, fin.key);
  const add = () => {
    quote.add({ kind: 'print', slug: item.slug, opts: { Size: shop.sizes[size].size, Finish: fin.label }, period: 0, qty, start: '', notes: '', buy: true });
    quote.toast(`Added ${item.title} to your cart `, { href: '/quote', label: 'View cart' });
  };
  const more = shop.items.filter(i => i.slug !== item.slug && (!item.collection || i.collection === item.collection)).slice(0, 8);
  return <>
    <PreviewNote shop={shop}/>
    <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span><Link href="/prints">Art Prints</Link><span>›</span>{item.title}</div>
    <div className="wrap pdp">
      <div className="gallery"><div className="main print-main"><img src={item.image} alt={item.title} onClick={() => setOpen(true)}/></div></div>
      {open ? <div className="viewer" role="dialog" aria-modal="true" aria-label={item.title} onClick={() => setOpen(false)}><button type="button" className="viewer-close" aria-label="Close photo">×</button><img src={item.image} alt={item.title}/></div> : null}
      <div className="info info-head">
        <h1>{item.title}</h1>
        <div className="sku">{item.collection ? `${item.collection} · ` : ''}Art print</div>
        <div className="price">{money0(fromPrice(shop))} <small>and up · buy &amp; keep</small></div>
      </div>
      <div className="info info-top">
        <p>Pop art by Justin DeMatteis, printed to order in Ontario. Choose the size and finish that fits your wall.</p>
        <h2 className="h4">Specifications</h2>
        <table className="specs"><tbody>
          {shop.finishes.map(f => <tr key={f.key}><td>{f.label}</td><td>{f.note}</td></tr>)}
          <tr><td>Sizes</td><td>{shop.sizes.map(s => s.size).join(' · ')}</td></tr>
          <tr><td>Made</td><td>Printed to order, ships in about a week</td></tr>
        </tbody></table>
      </div>
      <aside className="buybox">
        <div className="bp">{money(price)} <small>each · buy &amp; keep</small></div>
        <fieldset className="field optcards"><legend>Size</legend>
          {shop.sizes.map((s, i) => <label key={s.size} className={`optcard ${size === i ? 'on' : ''}`}><input type="radio" name="print-size" checked={size === i} onChange={() => setSize(i)}/><span className="oc-body"><b>{s.size}</b><small>from {money0(Math.min(...shop.finishes.map(f => Number(s[f.key]) || Infinity)))}</small></span></label>)}
        </fieldset>
        <fieldset className="field optcards"><legend>Finish</legend>
          {shop.finishes.map(f => <label key={f.key} className={`optcard ${fin.key === f.key ? 'on' : ''}`}><input type="radio" name="print-finish" checked={fin.key === f.key} onChange={() => setFinish(f.key)}/><span className="oc-body"><b>{f.label}</b><small>{f.note} · {money0(printPrice(shop, size, f.key))}</small></span></label>)}
        </fieldset>
        <div className="field"><label htmlFor="print-qty">Quantity</label><input id="print-qty" type="number" min="1" max="20" value={qty} onChange={e => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}/></div>
        <div className="bt"><span>Total</span><b>{money(price * qty)}</b></div>
        <button type="button" className="btn btn-red btn-block" onClick={add}>Add to Cart</button>
        <Link className="btn btn-dark btn-block" href="/quote">View Cart</Link>
      </aside>
    </div>
    {more.length ? <section className="section" style={{ paddingTop: 10 }}><div className="wrap"><h2 className="sec-title">More prints</h2><div className="carousel">{more.map(i => <PrintCard key={i.slug} item={i} shop={shop}/>)}</div></div></section> : null}
  </>;
}

export function PrintPage() {
  return <Suspense fallback={<div className="wrap" style={{ minHeight: 400 }}/>}><PrintInner/></Suspense>;
}

// Shop page teaser: the prints collection, while it's on.
export function PrintsShelf() {
  const shop = usePrintShop();
  if (!shop.on || !shop.items.length) return null;
  return <section className="section" style={{ paddingTop: 10 }}><div className="wrap">
    <div className="toolbar"><h2 className="sec-title" style={{ margin: 0 }}>Art Prints</h2><Link href="/prints" className="btn btn-line">Shop all prints →</Link></div>
    <div className="carousel">{shop.items.slice(0, 10).map(i => <PrintCard key={i.slug} item={i} shop={shop}/>)}</div>
  </div></section>;
}
