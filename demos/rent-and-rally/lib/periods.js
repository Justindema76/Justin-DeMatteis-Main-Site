// Rental periods: how many "day rates" each one costs, and how many days it covers.
// The longer they rent, the more they save. Order matters: saved quotes store the position.
export const PERIODS = [
  { label: '1 day', mult: 1, days: 1 },
  { label: 'Weekend (Fri to Mon)', mult: 2, days: 3 },
  { label: '2 days', mult: 1.75, days: 2 },
  { label: '3 days', mult: 2, days: 3 },
  { label: '1 week', mult: 4, days: 7 },
  { label: '2 weeks', mult: 7, days: 14 },
];
// Percent saved compared to paying the day rate for every day.
export const periodSave = per => Math.round((1 - per.mult / per.days) * 100);
// "1 week · save 43%"
export const periodLabel = per => (periodSave(per) > 0 ? `${per.label} · save ${periodSave(per)}%` : per.label);
// Periods a rental can be booked for (a rental can set a minimum, e.g. a weekend).
export const allowedPeriods = pricing => PERIODS.map((per, i) => ({ ...per, i })).filter(per => per.mult >= (pricing?.minMult || 1)).sort((a, b) => a.days - b.days || a.i - b.i);
export const firstPeriod = pricing => allowedPeriods(pricing)[0]?.i ?? 0;
export const maxQty = pricing => pricing?.max || 0;
const roundCents = n => Math.round(n * 100) / 100;
export const periodPrice = (rate, per) => roundCents(rate * per.mult);

// "(+$50/day)" in an option's name adds $50 to the day rate.
// "(+$209 one-time)" is charged once per item, whatever the rental period (custom banners, balloons).
// A value can hold several picks (tick-box options join them with "; "), so every amount is added up.
const ONE_TIME = /\+\$+(\d+(?:\.\d+)?)\s*one-time/gi;
const sum = (text, re) => [...String(text || '').matchAll(re)].reduce((s, m) => s + Number(m[1]), 0);
export const surcharge = value => sum(String(value || '').replace(ONE_TIME, ''), /\+\$+(\d+(?:\.\d+)?)/g);
export const oneTimeCharge = value => sum(value, ONE_TIME);
// Day-rate extras and one-time charges for a set of chosen options ({ label: value }).
export const optionCharges = opts => {
  const values = Object.values(opts || {});
  return {
    perDay: values.reduce((sum, v) => sum + surcharge(v), 0),
    oneTime: values.reduce((sum, v) => sum + oneTimeCharge(v), 0),
  };
};

// Quantity pricing, set in the admin as an option shown as "quantity pricing", with lines like
// "Minimum 5", "10 or more: 10% off", "20 or more: 15% off".
export function parsePricing(options) {
  const o = (options || []).find(x => x.style === 'pricing');
  if (!o) return null;
  let min = 1;
  const tiers = [];
  let minMult = 1;
  let max = 0;
  for (const { v } of o.values || []) {
    const mp = /minimum\s*(?:rental\s*)?period\W*(.+)/i.exec(v || '');
    if (mp) {
      const want = mp[1].toLowerCase();
      const per = PERIODS.find(x => want.includes(x.label.toLowerCase().split(' (')[0])) || (/week/.test(want) ? PERIODS[4] : null);
      if (per) minMult = Math.max(minMult, per.mult);
      continue;
    }
    const mx = /maximum\D*(\d+)/i.exec(v || '');
    if (mx) { max = Number(mx[1]); continue; }
    const m = /minimum\D*(\d+)/i.exec(v || '');
    if (m) { min = Math.max(1, Number(m[1])); continue; }
    const t = /(\d+)\s*(?:or more|\+|and up|plus)\D*?(\d+(?:\.\d+)?)\s*%/i.exec(v || '');
    if (t) tiers.push({ qty: Number(t[1]), off: Number(t[2]) });
  }
  tiers.sort((a, b) => a.qty - b.qty);
  return min > 1 || tiers.length || minMult > 1 || max ? { min, tiers, minMult, max } : null;
}
// Percent off for this many (the best tier reached).
export const tierOff = (pricing, qty) => (pricing?.tiers || []).reduce((off, t) => (qty >= t.qty ? Math.max(off, t.off) : off), 0);
export const minQty = pricing => Math.max(1, pricing?.min || 1);

// Items for sale (buy & keep), not rented: no day rate, a buy price.
export const isForSale = p => !(Number(p?.price) > 0) && Number(p?.buy) > 0;

// Build your own bundle: the more DIFFERENT rentals on one quote, the bigger the discount.
// Applies to rental charges only (not ready-made packages, not things bought, not one-time extras).
export const BUNDLE_TIERS = [{ kinds: 3, off: 5 }, { kinds: 4, off: 7 }, { kinds: 5, off: 10 }];
export const bundleOff = kinds => BUNDLE_TIERS.reduce((off, t) => (kinds >= t.kinds ? t.off : off), 0);
export const nextBundle = kinds => BUNDLE_TIERS.find(t => t.kinds > kinds) || null;

// Booking ahead: the earliest a rental can start is LEAD_DAYS days from today (no next-day orders).
export const LEAD_DAYS = 3;
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const earliestStart = (now = new Date()) => ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + LEAD_DAYS));
export const DEPOSIT_NOTE = 'A security deposit for damage is required before delivery. If there is no damage, it goes toward your rental.';

// Giant inflatables and air dancers: clearance, bylaws, power and wind notes.
// Applies to rentals in those categories and to their Shop (buy & keep) versions.
const BIG_CATS = /inflatable|air-dancer|dancer/;
export const needsSiteNotes = (p, products = {}) => {
  if (!p || /blower/i.test(p.slug)) return false;
  if (BIG_CATS.test(p.category || '')) return true;
  const rental = products[(p.related || [])[0]];
  return /^buy-/.test(p.slug) && !!rental && BIG_CATS.test(rental.category || '');
};
const specOf = (p, re) => (p.specs || []).find(r => re.test(r.label))?.value || '';
export const siteNotes = p => {
  const size = specOf(p, /^size$/i);
  const height = specOf(p, /height/i);
  const dancer = /dancer/i.test(`${p.category} ${p.name}`);
  return [
    { title: 'Space & clearance', text: `${size ? `It is ${size}. ` : height ? `It stands ${height.replace(/^approx\.?\s*/i, 'about ').replace(/^\w/, c => c.toLowerCase())}. ` : ''}Make sure there is clear, flat ground with room around the base for ${dancer ? 'the blower' : 'stakes and tethers'} (about 5 ft on every side), and nothing overhead: no power lines, wires, trees or signs above it. Keep it back from the road so it doesn't block drivers' view.` },
    { title: 'City bylaws & permits', text: 'Many cities have sign or advertising bylaws for large inflatables and air dancers. Some need a permit or limit how long they can stay up. Please check with your city before your event: getting any permit is your responsibility. We are happy to tell you what we know for your area.' },
    { title: 'Power', text: `It needs a standard outdoor outlet nearby (within about 50 ft) for the blower${dancer ? '' : ', running the whole time it is up'}. No outlet? Tell us in your quote.` },
    { title: 'Wind & weather', text: 'For safety it comes down in high winds or storms. If the forecast is unsafe on your date, we reschedule.' },
  ];
};
