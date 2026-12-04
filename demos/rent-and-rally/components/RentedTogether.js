'use client';

import { useState } from 'react';
import { money } from './rrBlocks';
import { useQuote } from './QuoteProvider';
import { bundleOff } from '@/lib/periods';

// "Frequently rented together": this rental plus a few that go with it (from its Related
// rentals in the admin). Tick the ones you want and add them all to the quote in one go.
// Each is added with its default choices, the shortest period it allows and its minimum quantity.
export default function RentedTogether({ items = [] }) {
  const quote = useQuote();
  const [picked, setPicked] = useState(() => items.map(() => true));
  if (items.length < 2) return null;
  const chosen = items.filter((_, i) => picked[i]);
  const perDay = chosen.reduce((s, it) => s + it.price * it.qty, 0);
  const off = bundleOff(chosen.length);

  const addAll = () => {
    chosen.forEach(it => quote.add({ kind: 'item', slug: it.slug, opts: it.opts, period: it.period, qty: it.qty, start: '', notes: '' }));
    quote.toast(`Added ${chosen.length} rental${chosen.length === 1 ? '' : 's'} to your quote `, { href: '/quote', label: 'View quote' });
  };

  return (
    <section className="section together-wrap" style={{ paddingTop: 10 }}><div className="wrap">
      <h2 className="sec-title">Frequently rented together</h2>
      <div className="together">
        <div className="together-items">
          {items.map((it, i) => (
            <label key={it.slug} className={`together-item ${picked[i] ? 'on' : ''}`}>
              <input type="checkbox" checked={picked[i]} onChange={() => setPicked(p => p.map((x, j) => (j === i ? !x : x)))} aria-label={`Include ${it.name}`}/>
              <img src={it.image} alt="" loading="lazy"/>
              <span className="t-name">{i === 0 ? <small>This rental</small> : null}{it.name}</span>
              <span className="t-price">{money(it.price)}<small>/day{it.qty > 1 ? ` × ${it.qty}` : ''}</small></span>
            </label>
          ))}
        </div>
        <div className="together-total">
          <div><small>{chosen.length} selected</small><b>{money(perDay)} <small>/day</small></b></div>
          {off ? <p className="t-save">Bundle discount: save {off}% on your quote</p> : chosen.length ? <p className="t-save muted">Rent 3 different items to save 5%</p> : null}
          <button type="button" className="btn btn-red btn-block" onClick={addAll} disabled={!chosen.length}>Add {chosen.length} to Quote</button>
        </div>
      </div>
    </div></section>
  );
}
