'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DEPOSIT_NOTE, LEAD_DAYS, PERIODS, allowedPeriods, earliestStart, firstPeriod, maxQty, minQty, optionCharges, periodLabel, periodSave, tierOff } from '@/lib/periods';
import { money, money0 } from './rrBlocks';
import { useQuote } from './QuoteProvider';

// Full-screen photo viewer: arrows, swipe, Esc or tap outside to close.
function Viewer({ images, alt, index, setIndex, onClose }) {
  const touch = useRef(null);
  const n = images.length;
  const show = i => setIndex(((i % n) + n) % n);
  useEffect(() => {
    const key = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    };
    window.addEventListener('keydown', key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = overflow; };
  });
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`${alt}, photo ${index + 1} of ${n}`} onClick={onClose}
      onTouchStart={e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
      onTouchEnd={e => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current[0];
        const dy = e.changedTouches[0].clientY - touch.current[1];
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}>
      <button type="button" className="viewer-close" onClick={onClose} aria-label="Close photo">×</button>
      <img src={images[index]} alt={index === 0 ? alt : `${alt}, photo ${index + 1}`} onClick={e => e.stopPropagation()}/>
      {n > 1 ? <>
        <button type="button" className="viewer-nav prev" onClick={e => { e.stopPropagation(); show(index - 1); }} aria-label="Previous photo">‹</button>
        <button type="button" className="viewer-nav next" onClick={e => { e.stopPropagation(); show(index + 1); }} aria-label="Next photo">›</button>
        <div className="viewer-count">{index + 1} / {n}</div>
      </> : null}
    </div>
  );
}

function Gallery({ images, alt, index, setIndex }) {
  const touch = useRef(null);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const show = i => setIndex(((i % n) + n) % n);
  return (
    <div className="gallery">
      {open && images[index] ? createPortal(<Viewer images={images} alt={alt} index={index} setIndex={setIndex} onClose={() => setOpen(false)}/>, document.body) : null}
      <div
        className="main"
        onTouchStart={e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
        onTouchEnd={e => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current[0];
          const dy = e.changedTouches[0].clientY - touch.current[1];
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        <button type="button" className="zoom" onClick={() => images[index] && setOpen(true)} aria-label="Open photo larger">
          <img src={images[index] || ''} alt={index === 0 ? alt : `${alt}, photo ${index + 1}`} fetchPriority="high"/>
          <span className="zoom-hint" aria-hidden="true">⤢ Tap to enlarge</span>
        </button>
        {n > 1 ? <><button className="nav prev" aria-label="Previous photo" onClick={() => show(index - 1)}>‹</button><button className="nav next" aria-label="Next photo" onClick={() => show(index + 1)}>›</button></> : null}
      </div>
      {n > 1 ? (
        <div className="thumbs">{images.map((src, i) => (
          <button key={src + i} className={i === index ? 'on' : ''} aria-label={`Photo ${i + 1}`} onClick={() => show(i)}><img src={src} alt="" loading="lazy"/></button>
        ))}</div>
      ) : null}
    </div>
  );
}

// Gallery + booking box for a rental or package. The text in between is rendered on the server (children).
export default function PdpClient({ kind, item, images, children }) {
  const quote = useQuote();
  const [photo, setPhoto] = useState(0);
  const options = item.options || [];
  const [choice, setChoice] = useState(() => options.map(o => (o.style === 'checks' ? [] : o.style === 'count' ? o.values.map(() => 0) : 0)));
  const [period, setPeriod] = useState(() => firstPeriod(item.pricing));
  const least = minQty(item.pricing);
  const most = maxQty(item.pricing) || 999;
  const [qty, setQty] = useState(least);
  const [start, setStart] = useState('');
  const [minDate, setMinDate] = useState('');
  const [notes, setNotes] = useState('');
  const [boxVisible, setBoxVisible] = useState(true);
  const box = useRef(null);

  useEffect(() => {
    const day = ms => new Date(Date.now() + ms).toISOString().slice(0, 10);
    setMinDate(earliestStart());
    setStart(earliestStart());
  }, []);

  // phones: sticky add-to-quote bar, hidden while the booking box itself is on screen
  useEffect(() => {
    document.body.classList.add('has-mbar');
    let io;
    if (box.current && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([entry]) => setBoxVisible(entry.isIntersecting), { threshold: 0.15 });
      io.observe(box.current);
    }
    return () => { document.body.classList.remove('has-mbar'); io?.disconnect(); };
  }, []);

  // An option with `when` only shows (and counts) while another option's pick contains that text.
  // "How many" add-ons: 3 x "Base weights (+$25/day)" becomes "3 × Base weights (+$75/day)".
  const times = (v, n) => `${n} × ${v.replace(/\+\$(\d+(?:\.\d+)?)/g, (m, x) => `+$${Math.round(Number(x) * n * 100) / 100}`)}`;
  const valueOf = (o, c) => (o.style === 'checks' ? (c.length ? c.map(j => o.values[j]?.v).join('; ') : 'None')
    : o.style === 'count' ? (c.some(Boolean) ? c.map((n, j) => (n ? times(o.values[j].v, n) : '')).filter(Boolean).join('; ') : 'None')
    : o.values[c]?.v || '');
  const isEmpty = (o, c) => (o.style === 'checks' && !c.length) || (o.style === 'count' && !c.some(Boolean));
  const shown = useMemo(() => {
    const picked = Object.fromEntries(options.map((o, i) => [o.label, valueOf(o, choice[i])]));
    return options.map(o => !o.when || String(picked[o.when.option] || '').includes(o.when.has));
  }, [options, choice]);
  const chosen = useMemo(() => Object.fromEntries(options.flatMap((o, i) => (shown[i] && !isEmpty(o, choice[i]) ? [[o.label, valueOf(o, choice[i])]] : []))), [options, choice, shown]);
  const charges = optionCharges(chosen);
  const off = tierOff(item.pricing, qty);
  const sale = !!item.sale;
  const rate = sale ? item.buy : Math.round((item.price + charges.perDay) * (1 - off / 100) * 100) / 100;
  const per = PERIODS[period];
  const oneTime = charges.oneTime * qty;
  const total = Math.round((sale ? rate * qty + oneTime : rate * per.mult * qty + oneTime) * 100) / 100;

  const shared = useMemo(() => options.map(o => {
    const counts = {};
    (o.values || []).forEach(v => { if (v.note) counts[v.note] = (counts[v.note] || 0) + 1; });
    return Object.keys(counts).find(n => counts[n] >= 3) || '';
  }), [options]);

  const clamp = n => Math.max(0, Math.min(20, n));
  const setCount = (i, j, n) => setChoice(c => c.map((x, k) => (k !== i ? x : x.map((m, jj) => (jj === j ? clamp(n) : m)))));
  const bump = (i, j, d) => setChoice(c => c.map((x, k) => (k !== i ? x : x.map((m, jj) => (jj === j ? clamp(m + d) : m)))));
  const pick = (i, j) => {
    setChoice(c => c.map((x, k) => (k !== i ? x : options[i].style === 'checks' ? (x.includes(j) ? x.filter(n => n !== j) : [...x, j].sort((a, b) => a - b)) : j)));
    const img = options[i].values[j]?.img;
    if (img && images[img - 1]) setPhoto(img - 1);
  };
  // "(+$5/day)" / "(+$94.95 one-time)" shown as a price tag on a card instead of inside the name.
  const tag = v => {
    const m = /\s*\(\+\$([\d.]+)\s*(\/day|one-time)[^)]*\)/i.exec(v);
    const n = Number(m?.[1]);
    const amount = m ? (Number.isInteger(n) ? money0(n) : money(n).replace('CAD$ ', '$')) : '';
    return m ? [v.replace(m[0], ''), `+${amount}${m[2] === '/day' ? '/day' : ' one-time'}`] : [v, ''];
  };

  const addToQuote = () => {
    quote.add({ kind, slug: item.slug, opts: chosen, period: sale ? 0 : period, qty, start: sale ? '' : start, notes: notes.trim(), ...(sale ? { buy: true } : {}) });
    quote.toast(`Added ${item.name} to your quote `, { href: '/quote', label: 'View quote' });
  };

  return (
    <>
      <Gallery images={images.length ? images : ['']} alt={item.name} index={photo} setIndex={setPhoto}/>
      {children}
      <aside className="buybox" ref={box}>
        <div className="bp">{money(rate)} <small>{sale ? 'each · buy & keep' : '/day'}</small></div>
        {options.map((o, i) => (!shown[i] ? null : o.style === 'tiles' ? (
          <fieldset className="field opttiles" key={o.label}>
            <legend>{o.label}: <span>{tag(o.values[choice[i]]?.v || '')[0]}</span></legend>
            <div className="tiles">
              {o.values.map((v, j) => (
                <label key={j} className={`opttile ${choice[i] === j ? 'on' : ''}`}>
                  <input type="radio" name={`opt-${i}`} checked={choice[i] === j} onChange={() => pick(i, j)}/>
                  {v.src || (v.img && images[v.img - 1]) ? <img src={v.src || images[v.img - 1]} alt="" loading="lazy"/> : null}
                  <span>{tag(v.v)[0]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : o.style === 'count' ? (
          <fieldset className="field optcards" key={o.label}>
            <legend>{o.label}</legend>
            {o.hint || shared[i] ? <p className="opthint">{[o.hint, shared[i]].filter(Boolean).join(' ')}</p> : null}
            {o.values.map((v, j) => {
              const [name, price] = tag(v.v);
              const n = choice[i][j];
              return (
                <div key={j} className={`optcard optcount ${n ? 'on' : ''}`}>
                  <span className="oc-body"><b>{name}</b>{price ? <small>{price.replace(/^\+/, '')} each</small> : null}{v.note && v.note !== shared[i] ? <small>{v.note}</small> : null}</span>
                  <span className="qty" role="group" aria-label={`How many: ${name}`}>
                    <button type="button" aria-label={`One less ${name}`} onClick={() => bump(i, j, -1)} disabled={!n}>−</button>
                    <input type="number" min="0" max="20" value={n} aria-label={`How many: ${name}`} onChange={e => setCount(i, j, Number(e.target.value) || 0)}/>
                    <button type="button" aria-label={`One more ${name}`} onClick={() => bump(i, j, 1)}>+</button>
                  </span>
                </div>
              );
            })}
          </fieldset>
        ) : o.style === 'cards' || o.style === 'checks' ? (
          <fieldset className="field optcards" key={o.label}>
            <legend>{o.label}</legend>
            {o.hint || shared[i] ? <p className="opthint">{[o.hint, shared[i]].filter(Boolean).join(' ')}</p> : null}
            {o.values.map((v, j) => {
              const on = o.style === 'checks' ? choice[i].includes(j) : choice[i] === j;
              const [name, price] = tag(v.v);
              return (
                <label key={j} className={`optcard ${on ? 'on' : ''}`}>
                  <input type={o.style === 'checks' ? 'checkbox' : 'radio'} name={`opt-${i}`} checked={on} onChange={() => pick(i, j)}/>
                  <span className="oc-body" title={v.note || undefined}><b>{name}</b>{on && v.note && v.note !== shared[i] ? <small>{v.note}</small> : null}</span>
                  <span className="oc-price">{price || v.tag || (o.style === 'cards' && o.values.some(x => /\/day/.test(tag(x.v)[1])) ? 'Included' : '')}</span>
                </label>
              );
            })}
          </fieldset>
        ) : (
          <div className="field" key={o.label}>
            <label htmlFor={`opt-${i}`}>{o.label}</label>
            <select id={`opt-${i}`} value={choice[i]} onChange={e => pick(i, Number(e.target.value))}>
              {o.values.map((v, j) => { const [name, price] = tag(v.v); return <option key={j} value={j}>{price ? `${name} · ${price.replace(/^\+/, '').replace(' one-time', '')}` : name}</option>; })}
            </select>
          </div>
        )))}
        {sale ? null : <div className="field-pair">
          <div className="field"><label htmlFor="bbStart">Start date</label><input type="date" id="bbStart" value={start} min={minDate} onChange={e => setStart(e.target.value && minDate && e.target.value < minDate ? minDate : e.target.value)}/></div>
          <div className="field"><label htmlFor="bbPeriod">Rental period</label><select id="bbPeriod" value={period} onChange={e => setPeriod(Number(e.target.value))}>{allowedPeriods(item.pricing).map(p => <option key={p.label} value={p.i}>{periodLabel(p)}</option>)}</select></div>
        </div>}
        <div className="field"><label htmlFor="bbQty">Quantity{least > 1 || most < 999 ? <small className="qmin"> ({[least > 1 ? `minimum ${least}` : '', most < 999 ? `up to ${most}` : ''].filter(Boolean).join(', ')})</small> : null}</label><div className="qty">
          <button type="button" aria-label="Less" onClick={() => setQty(q => Math.max(least, q - 1))} disabled={qty <= least}>−</button>
          <input id="bbQty" type="number" min={least} value={qty} onChange={e => setQty(Math.min(most, Math.max(least, Number(e.target.value) || least)))}/>
          <button type="button" aria-label="More" onClick={() => setQty(q => Math.min(most, q + 1))} disabled={qty >= most}>+</button>
        </div></div>
        <div className="lines">
          <div><span>{sale ? 'Price' : 'Rate'}</span><span>{money(rate)} × {qty}</span></div>
          {off ? <div><span>Bulk discount</span><span>{off}% off each</span></div> : null}
          {sale ? null : <div><span>Period</span><span>{per.label}{periodSave(per) > 0 ? ` (save ${periodSave(per)}%)` : ''}</span></div>}
          {oneTime ? <div><span>One-time (yours to keep)</span><span>{money(oneTime)}</span></div> : null}
          <div className="tot"><span>Estimated</span><span>{money(total)}</span></div>
        </div>
        <div className="field"><label htmlFor="bbNotes">Notes (optional)</label><input id="bbNotes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Anything we should know?"/></div>
        <button className="btn btn-red btn-block" onClick={addToQuote}>Add to Quote</button>
        <Link className="btn btn-dark btn-block" href="/quote">View Quote</Link>
        <div className="fine">Delivery, setup and taxes confirmed with your quote.{sale ? null : <><br/>Book at least {LEAD_DAYS} days ahead. {DEPOSIT_NOTE}</>}</div>
        {kind === 'item' && !sale ? <div className="bundle-hint"><b>Bundle &amp; save:</b> rent 3 different items and save 5%, 4 save 7%, 5 or more save 10%.</div> : null}
      </aside>
      <div className={`mbar ${boxVisible ? 'away' : ''}`}>
        <div><small>Estimated</small><b>{money(total)}{sale ? '' : ` · ${per.mult > 1 ? per.label : '1 day'}`}</b></div>
        <button className="btn btn-red" onClick={addToQuote}>Add to Quote</button>
      </div>
    </>
  );
}
