'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { needsSiteNotes, DEPOSIT_NOTE, LEAD_DAYS, PERIODS, allowedPeriods, bundleOff, earliestStart, nextBundle, maxQty, minQty, optionCharges, periodLabel, tierOff } from '@/lib/periods';
import { money } from './rrBlocks';
import { useQuote } from './QuoteProvider';
import { printPrice, usePrintShop } from '@/lib/printShop';

const AREAS = ['Hamilton', 'Stoney Creek', 'Burlington', 'Ancaster', 'Dundas', 'Grimsby', 'St. Catharines', 'Niagara Falls', 'Oakville', 'Mississauga', 'Brantford', 'Toronto'];
const SITE_TYPES = ['Business / storefront', 'Car dealership', 'Home / backyard', 'Park or public space', 'Event venue', 'Other'];
const SURFACES = ['Grass', 'Pavement / parking lot', 'Gravel', 'Indoors', 'Not sure'];
const YES_NO = ['Yes', 'No', 'Not sure'];
const TIMES = ['Flexible', 'Morning (8am to 12pm)', 'Afternoon (12pm to 5pm)', 'Evening (after 5pm)'];
const POSTAL = /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/;
const Pick = ({ id, name, label, list, first }) => <div className="field"><label htmlFor={id}>{label}</label><select id={id} name={name} defaultValue="">{first ? <option value="">{first}</option> : null}{list.map(a => <option key={a}>{a}</option>)}</select></div>;

export default function QuotePage({ products, packages, siteName, contactEmail, dbUrl, dbKey }) {
  const quote = useQuote();
  const prints = usePrintShop();
  // Art print lines: priced by size and finish (Shopify Studio → Gallery → Art prints).
  const printBase = l => {
    const item = prints.on && prints.items.find(i => i.slug === l.slug);
    if (!item) return null;
    const size = Math.max(0, prints.sizes.findIndex(s => s.size === l.opts?.Size));
    const finish = prints.finishes.find(f => f.label === l.opts?.Finish) || prints.finishes[0];
    return { slug: item.slug, name: `${item.title} (Art print)`, sku: 'PRINT', images: [item.image], buy: printPrice(prints, size, finish.key), print: true };
  };
  const [sent, setSent] = useState(null);
  const [failed, setFailed] = useState('');
  const [busy, setBusy] = useState(false);
  const [pickup, setPickup] = useState(false);
  const [error, setError] = useState('');

  // Drop saved lines for anything that's no longer in the catalogue.
  useEffect(() => {
    if (!quote.ready || !prints.ready) return;
    const kept = quote.lines.filter(l => (l.kind === 'pkg' ? packages[l.slug] : l.kind === 'print' ? printBase(l) : products[l.slug]) && PERIODS[l.period]);
    if (kept.length !== quote.lines.length) quote.replace(kept);
  }, [quote.ready, prints.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(() => quote.lines.map((l, index) => {
    const base = l.kind === 'pkg' ? packages[l.slug] : l.kind === 'print' ? printBase(l) : products[l.slug];
    if (!base || !PERIODS[l.period]) return null;
    // "Ask to buy" lines: priced at the buy price, once, instead of a rental rate.
    if (l.buy && !base.buy) return null;
    const charges = l.buy ? { perDay: 0, oneTime: 0 } : optionCharges(l.opts);
    const off = l.kind === 'pkg' || l.buy ? 0 : tierOff(base.pricing, l.qty);
    const rate = l.buy ? base.buy : Math.round((base.price + charges.perDay) * (1 - off / 100) * 100) / 100;
    const oneTime = charges.oneTime * l.qty;
    return {
      index, line: l, base, rate, oneTime, off,
      total: Math.round((l.buy ? rate * l.qty : rate * PERIODS[l.period].mult * l.qty + oneTime) * 100) / 100,
      image: l.kind === 'pkg' ? base.image : base.images?.[0] || '',
      href: l.kind === 'pkg' ? `/packages/${base.slug}` : l.kind === 'print' ? `/print?p=${base.slug}` : `/rental/${base.slug}`,
      opts: Object.entries(l.opts || {}).map(([k, v]) => `${k}: ${v}`).join(' · '),
    };
  }).filter(Boolean), [quote.lines, products, packages, prints]); // eslint-disable-line react-hooks/exhaustive-deps
  const subtotal = rows.reduce((s, r) => s + r.total, 0);
  // Bundle discount: different rentals on this quote (not packages or purchases).
  const rentalRows = rows.filter(r => r.line.kind !== 'pkg' && !r.line.buy);
  const kinds = new Set(rentalRows.map(r => r.line.slug)).size;
  const bundlePct = bundleOff(kinds);
  const rentalCharges = rentalRows.reduce((s, r) => s + (r.total - r.oneTime), 0);
  const bundleSave = Math.round(rentalCharges * bundlePct) / 100;
  const next = nextBundle(kinds);
  const total = Math.round((subtotal - bundleSave) * 100) / 100;
  // Anything not marked as a purchase is a rental (packages are rentals).
  const renting = rows.some(r => !r.line.buy);
  const buying = rows.some(r => r.line.buy);
  const bigItems = rows.filter(r => !r.line.buy).filter(r => r.line.kind !== 'pkg' ? needsSiteNotes(r.base, products) : (r.base.items || []).some(i => needsSiteNotes(products[i.product], products)));

  const submit = async event => {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    const value = name => String(form[name]?.value || '').trim();
    const missing = ['name', 'phone', 'email'].find(n => !value(n));
    if (missing) { setError('Please add your name, phone and email.'); form[missing].focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) { setError('Please check your email address.'); form.email.focus(); return; }
    const noAddress = !renting && pickup;
    const needAddr = noAddress ? null : ['street', 'city', 'postal'].find(n => !value(n));
    if (needAddr) { setError(renting ? 'Please add the full address where the rentals go (street, city and postal code). We use it to plan delivery and setup.' : 'Please add the delivery address (street, city and postal code), or choose pick up.'); form[needAddr].focus(); return; }
    if (!noAddress && !POSTAL.test(value('postal'))) { setError('Please check the postal code (like L8P 4R5).'); form.postal.focus(); return; }
    const soonest = earliestStart();
    const tooSoon = rows.find(r => !r.line.buy && (!r.line.start || r.line.start < soonest));
    if (tooSoon) { setError(`Please pick a start date for ${tooSoon.base.name} on or after ${soonest}. We need at least ${LEAD_DAYS} days to prepare your order.`); return; }

    const lines = rows.map(r => ({
      kind: r.line.kind, id: r.base.slug, name: r.base.name, sku: r.base.sku || '', qty: r.line.qty,
      period: r.line.buy ? 'PURCHASE (buy, not rent)' : PERIODS[r.line.period].label, start: r.line.buy ? '' : r.line.start || '', options: r.opts.replace(/ · /g, ', '),
      notes: r.line.notes || '', rate: r.rate, one_time: r.oneTime, total: r.total,
      image: r.image && !/^https?:/.test(r.image) ? new URL(r.image, window.location.href).href : r.image,
    }));
    const postal = value('postal').toUpperCase().replace(/^(...)[ -]?(...)$/, '$1 $2');
    const address = `${value('street')}${value('unit') ? `, ${value('unit')}` : ''}, ${value('city')}, ON ${postal}`;
    const site = [
      noAddress ? 'Pick up (no delivery)' : `${renting ? 'Address' : 'Delivery address'}: ${address}`,
      value('siteType') && `Location type: ${value('siteType')}`,
      value('surface') && `Setup surface: ${value('surface')}`,
      value('power') && `Outdoor outlet within 50 ft: ${value('power')}`,
      value('overhead') && `Clear overhead (no power lines or trees): ${value('overhead')}`,
      value('time') && `Best delivery time: ${value('time')}`,
      value('onsite') && `On-site contact: ${value('onsite')}`,
    ].filter(Boolean);
    const row = {
      name: value('name').slice(0, 200), business: value('business').slice(0, 200), phone: value('phone').slice(0, 60),
      email: value('email').slice(0, 200), area: (noAddress ? 'Pick up' : value('city')).slice(0, 120), notes: [...site, value('notes') && `Notes: ${value('notes')}`, bundleSave ? `Bundle discount ${bundlePct}% (${kinds} different rentals): -${money(bundleSave)}` : ''].filter(Boolean).join('\n').slice(0, 4000),
      lines, estimated_total: total,
    };
    const text = [
      `${renting ? (buying ? 'RENTAL + PURCHASE REQUEST' : 'RENTAL QUOTE REQUEST') : 'PURCHASE REQUEST'} · ${siteName}`,
      `${row.name}${row.business ? ` (${row.business})` : ''} · ${row.phone} · ${row.email}`,
      ...site,
      '',
      ...lines.map(l => `• ${l.qty} × ${l.name}${l.options ? ` [${l.options}]` : ''}, ${l.period} from ${l.start || 'TBD'}: ${money(l.total)} (${money(l.rate)}/day${l.one_time ? ` + ${money(l.one_time)} one-time` : ''})${l.notes ? ` Notes: ${l.notes}` : ''}`),
      '',
      ...(bundleSave ? [`Bundle discount (${kinds} different rentals, ${bundlePct}% off rentals): -${money(bundleSave)}`] : []),
      `Estimated total: ${money(total)} before delivery & tax`,
      ...(renting ? [DEPOSIT_NOTE] : []),
      ...(bigItems.length ? ['Includes inflatables / air dancers: customer to confirm clearance (nothing overhead), power, and city bylaws or permits.'] : []),
      value('notes') ? `Notes: ${value('notes')}` : '',
    ].join('\n');

    // Shopify Studio demo: nothing is sent or saved anywhere.
    setBusy(true);
    await new Promise(r => setTimeout(r, 600));
    const ok = true;
    setBusy(false);
    if (ok) {
      quote.clear();
      setSent({ name: row.name.split(' ')[0], email: row.email, text });
      window.scrollTo(0, 0);
    } else {
      setFailed(text);
    }
  };

  const crumbs = <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>Your Quote</div>;

  if (sent) return <>{crumbs}<div className="wrap" style={{ paddingBottom: 50 }}><div className="empty sent">
    <h2>Thanks, {sent.name}! Your quote request is in.</h2>
    <p>We&apos;ll confirm availability and send your final price{sent.email ? ` to ${sent.email}` : ''}, usually the same day.</p>
    <p className="demo-note"><b>Demo store:</b> nothing was sent. On a real store this lands in the owner&apos;s Quote Requests inbox in their admin.</p>
    <details><summary>What you sent</summary><pre>{sent.text}</pre></details>
    <Link className="btn btn-red" href="/">Back to home</Link> <Link className="btn btn-line" href="/rentals">Keep browsing</Link>
  </div></div></>;

  if (!quote.ready || !prints.ready) return <>{crumbs}<div className="wrap" style={{ minHeight: 300 }}/></>;

  if (!rows.length) return <>{crumbs}<div className="wrap" style={{ paddingBottom: 50 }}><div className="empty">
    <h1 style={{ fontSize: 26, marginBottom: 10 }}>Your quote is empty</h1>
    <p>Add a package or individual rentals to request a quote.</p>
    <Link className="btn btn-red" href="/packages">Shop Packages</Link> <Link className="btn btn-line" href="/rentals">Browse Rentals</Link>
  </div></div></>;

  return <>{crumbs}
    <div className="wrap qgrid">
      <div>
        <div className="toolbar"><h1>Your Quote</h1><Link href="/rentals" className="btn btn-line">Continue Browsing</Link></div>
        <table className="qtable">
          <thead><tr><th>Item</th><th>Rate</th><th>Period</th><th>Qty</th><th>Subtotal</th></tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r.index}>
              <td><div className="it"><img src={r.image} alt=""/><div>
                <Link href={r.href}><b>{r.base.name}</b></Link>
                <span>{r.line.kind === 'pkg' ? 'Package' : r.line.kind === 'print' ? 'Art print' : `SKU ${r.base.sku}`}{r.opts ? ` · ${r.opts}` : ''}<br/>{r.line.buy ? <b>Buying (yours to keep)</b> : <><label className="q-start">Starts <input type="date" value={r.line.start || ''} min={earliestStart()} onChange={e => quote.update(r.index, { start: e.target.value })} aria-label={`Start date for ${r.base.name}`}/></label>{r.line.start && r.line.start < earliestStart() ? <small className="q-soon">Too soon: book at least {LEAD_DAYS} days ahead</small> : null}</>}{r.line.notes ? ` · “${r.line.notes}”` : ''}</span><br/>
                <button className="rm" onClick={() => quote.remove(r.index)}>Remove</button>
              </div></div></td>
              <td>{money(r.rate)}{r.line.buy ? ' each' : '/day'}{r.off ? <><br/><small>{r.off}% bulk discount</small></> : null}{r.oneTime ? <><br/><small>+ {money(r.oneTime)} one-time</small></> : null}</td>
              <td>{r.line.buy ? 'Purchase' : <select aria-label="Rental period" value={r.line.period} onChange={e => quote.update(r.index, { period: Number(e.target.value) })}>{(r.line.kind === 'pkg' ? allowedPeriods(null) : allowedPeriods(r.base.pricing)).map(p => <option key={p.label} value={p.i}>{periodLabel(p)}</option>)}</select>}</td>
              <td><input type="number" min={r.line.buy ? 1 : minQty(r.base.pricing)} value={r.line.qty} aria-label="Quantity" onChange={e => quote.update(r.index, { qty: Math.min(r.line.buy || !maxQty(r.base.pricing) ? 9999 : maxQty(r.base.pricing), Math.max(r.line.buy ? 1 : minQty(r.base.pricing), Number(e.target.value) || 1)) })}/>{!r.line.buy && minQty(r.base.pricing) > 1 ? <small className="qmin">min {minQty(r.base.pricing)}</small> : null}</td>
              <td><b>{money(r.total)}</b></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <aside className="summary">
        <h3>Summary</h3>
        <div className="lines">
          <div><span>Subtotal</span><span>{money(subtotal)}</span></div>
          {bundleSave ? <div className="bundle-save"><span>Bundle discount ({kinds} different rentals, {bundlePct}% off)</span><span>−{money(bundleSave)}</span></div> : null}
          <div><span>{renting ? <>Delivery &amp; setup</> : 'Delivery or pick up'}</span><span>{renting ? 'Quoted' : 'Pick up free'}</span></div>
          {renting ? <div><span>Damage deposit</span><span>Goes toward rent</span></div> : null}
          <div className="tot"><span>Estimated total</span><span>{money(total)}</span></div>
        </div>
        {bigItems.length ? <p className="q-policy q-big"><b>Inflatables &amp; air dancers:</b> need clear space (nothing overhead), an outlet nearby and city bylaw OK.</p> : null}
        {renting ? <p className="q-policy">Damage deposit before delivery (goes toward your rent if no damage). Book {LEAD_DAYS}+ days ahead.</p> : <p className="q-policy">Pick up for free, or we deliver (delivery is quoted). We confirm stock, price and timing with you before you pay.</p>}
        {renting && next ? <p className="bundle-nudge"><b>Build your own bundle:</b> add {next.kinds - kinds} more different rental{next.kinds - kinds === 1 ? '' : 's'} to save {next.off}% on your rentals.</p> : null}
        <form onSubmit={submit} noValidate>
          <div className="row2">
            <div className="field"><label htmlFor="q-name">Full name</label><input id="q-name" name="name" autoComplete="name" required/></div>
            <div className="field"><label htmlFor="q-business">Business (optional)</label><input id="q-business" name="business" autoComplete="organization"/></div>
          </div>
          <div className="row2">
            <div className="field"><label htmlFor="q-phone">Phone</label><input id="q-phone" name="phone" type="tel" autoComplete="tel" required/></div>
            <div className="field"><label htmlFor="q-email">Email</label><input id="q-email" name="email" type="email" autoComplete="email" required/></div>
          </div>
          {renting ? <><h3 className="q-sub">Event address</h3></>
          : <><h3 className="q-sub">Pick up or delivery?</h3>
          <div className="q-choice" role="radiogroup" aria-label="Pick up or delivery">
            <label><input type="radio" name="fulfil" checked={pickup} onChange={() => setPickup(true)}/> I&apos;ll pick it up</label>
            <label><input type="radio" name="fulfil" checked={!pickup} onChange={() => setPickup(false)}/> Deliver it to me</label>
          </div></>}
          {renting || !pickup ? <>
          <div className="field"><label htmlFor="q-street">Street address</label><input id="q-street" name="street" autoComplete="address-line1" placeholder="123 Main St E" required/></div>
          <div className="field"><label htmlFor="q-city">City</label><input id="q-city" name="city" list="q-cities" autoComplete="address-level2" placeholder="Hamilton" required/><datalist id="q-cities">{AREAS.map(a => <option key={a} value={a}/>)}</datalist></div>
          <div className="row2">
            <div className="field"><label htmlFor="q-unit">Unit (optional)</label><input id="q-unit" name="unit" autoComplete="address-line2"/></div>
            <div className="field"><label htmlFor="q-postal">Postal code</label><input id="q-postal" name="postal" autoComplete="postal-code" placeholder="L8P 4R5" maxLength={7} required/></div>
          </div>
          </> : null}
          {renting ? <>
          <h3 className="q-sub">About the setup spot</h3>
          <div className="row2">
            <Pick id="q-type" name="siteType" label="Location" list={SITE_TYPES} first="Choose…"/>
            <Pick id="q-surface" name="surface" label="Surface" list={SURFACES} first="Choose…"/>
          </div>
          <div className="row2">
            <Pick id="q-power" name="power" label="Outlet within 50 ft?" list={YES_NO} first="Choose…"/>
            <Pick id="q-time" name="time" label="Delivery time" list={TIMES}/>
          </div>
          {bigItems.length ? <Pick id="q-overhead" name="overhead" label="Clear overhead? (no wires or trees)" list={YES_NO} first="Choose…"/> : null}
          </> : null}
          <div className="field"><label htmlFor="q-notes">Notes (optional)</label><textarea id="q-notes" name="notes" rows={2} placeholder={renting ? 'Exact setup spot, on-site contact, gate codes...' : 'Colours, how many, when you need it by...'}/></div>
          {error ? <p className="fine" style={{ color: 'var(--red)', textAlign: 'left' }} role="alert">{error}</p> : null}
          <button className="btn btn-red btn-block" style={{ marginTop: 14 }} disabled={busy}>{busy ? 'Sending…' : renting ? 'Request Quote' : 'Send Order Request'}</button>
        </form>
        <div className="fine">Taxes, delivery and final pricing confirmed by our team.</div>
        {failed ? <div className="done">
          <b>We couldn&apos;t send that just now.</b>
          <p className="fine" style={{ textAlign: 'left' }}>Your quote is still saved here. Try again in a minute, or copy this summary{contactEmail ? <> and email it to <a href={`mailto:${contactEmail}`}>{contactEmail}</a></> : null}.</p>
          <pre>{failed}</pre>
          <button className="btn btn-black btn-block" type="button" onClick={async () => { try { await navigator.clipboard.writeText(failed); quote.toast('Summary copied'); } catch { quote.toast('Select the text to copy it'); } }}>Copy summary</button>
        </div> : null}
      </aside>
    </div>
  </>;
}
