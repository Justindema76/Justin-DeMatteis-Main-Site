import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCatalogue, productMap } from '@/lib/catalogue';
import { allowedPeriods, firstPeriod, isForSale, minQty, needsSiteNotes, periodPrice, periodSave, siteNotes } from '@/lib/periods';
import { breadcrumbLd, clip, JsonLd, pageMeta, rentalLd } from '@/lib/seo';
import PdpClient from '@/components/PdpClient';
import BuyButton from '@/components/BuyButton';
import RentedTogether from '@/components/RentedTogether';
import { money, money0, ProductCard } from '@/components/rrBlocks';

// The three prices in the box under the price: 1 day, weekend, 1 week (or from the minimum).
const showPeriods = pricing => {
  const ok = allowedPeriods(pricing);
  const pick = [ok.find(x => x.mult === 1), ok.find(x => x.label.startsWith('Weekend')), ok.find(x => x.label === '1 week'), ok.find(x => x.label === '2 weeks')].filter(Boolean);
  return pick.slice(0, 3);
};

// A rental as it goes into "Frequently rented together": its first choice for each option,
// the shortest period it allows and its minimum quantity.
const togetherItem = p => ({
  slug: p.slug, name: p.name, price: p.price, image: p.images[0] || '',
  qty: minQty(p.pricing), period: firstPeriod(p.pricing),
  opts: Object.fromEntries((p.options || []).filter(o => !o.when && o.style !== 'checks' && o.style !== 'count' && o.values?.length).map(o => [o.label, o.values[0].v])),
});

export async function generateStaticParams() {
  const { products } = await getCatalogue();
  return products.map(p => ({ slug: p.slug }));
}

async function load(params) {
  const { slug } = await params;
  const catalogue = await getCatalogue();
  return { catalogue, p: catalogue.products.find(x => x.slug === slug) };
}

export async function generateMetadata({ params }) {
  const { catalogue, p } = await load(params);
  if (!p) return { title: 'Not found', robots: { index: false } };
  const cat = catalogue.categories.find(c => c.slug === p.category);
  return pageMeta({
    title: p.seoTitle || (isForSale(p) ? `Buy ${p.name}` : `${p.name} Rental`),
    description: p.seoDescription || (isForSale(p)
      ? `Buy the ${p.name} for ${money0(p.buy)}. Pick up or delivery in Hamilton, Niagara and the GTA. ${clip(p.description[0] || '', 110)}`
      : `Rent the ${p.name} from ${money0(p.price)}/day in Hamilton, Niagara and the GTA. ${clip(p.description[0] || '', 110)}`),
    path: `/rental/${p.slug}`,
    image: p.images[0],
  });
}

export default async function RentalPage({ params }) {
  const { catalogue, p } = await load(params);
  if (!p) notFound();
  const products = productMap(catalogue);
  const cat = catalogue.categories.find(c => c.slug === p.category);
  const related = p.related.map(slug => products[slug]).filter(Boolean);
  const inPackages = catalogue.packages.filter(pk => pk.items.some(i => i.product === p.slug));
  const ctx = { Link, products };

  return (
    <main id="main" data-active={p.category}>
      <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>{cat ? <><Link href={`/rentals/${cat.slug}`}>{cat.name}</Link><span>›</span></> : null}{p.name}</div>
      <div className="wrap pdp">
        <PdpClient kind="item" item={{ slug: p.slug, name: p.name, price: p.price, buy: p.buy, sale: isForSale(p), options: p.options, pricing: p.pricing }} images={p.images}>
          <div className="info info-head">
            <h1>{p.name}</h1>
            <div className="sku">SKU {p.sku}</div>
            {isForSale(p) ? <div className="price">{money(p.buy)} <small>each · buy &amp; keep</small></div> : <div className="price">{money(p.price)} <small>/ day</small></div>}
            {p.pricing ? <div className="qtiers">
              {p.pricing.min > 1 || p.pricing.minMult > 1 || p.pricing.max ? <span><b>{[p.pricing.min > 1 ? `Minimum ${p.pricing.min}` : '', p.pricing.minMult > 1 ? `minimum ${allowedPeriods(p.pricing)[0].label.split(' (')[0].toLowerCase()}` : '', p.pricing.max ? `up to ${p.pricing.max} per order` : ''].filter(Boolean).join(', ')}</b></span> : null}
              {p.pricing.tiers.length ? <span>Rent more, save more: {p.pricing.tiers.map(t => `${t.qty}+ save ${t.off}%`).join(' · ')}</span> : null}
            </div> : null}
            {isForSale(p) ? null : <div className="tiers">
              {showPeriods(p.pricing).map(per => <div key={per.label}>{per.label.split(' (')[0]}<b>{money0(periodPrice(p.price, per))}</b>{periodSave(per) > 0 ? <small className="save">save {periodSave(per)}%</small> : null}</div>)}
            </div>}
          </div>
          <div className="info info-top">
            {p.description.map((t, i) => <p key={i}>{t}</p>)}
            {p.features.length ? <><h2 className="h4">Features</h2><ul>{p.features.map((f, i) => <li key={i}>{f}</li>)}</ul></> : null}
            {p.specs.length ? <><h2 className="h4">Specifications</h2><table className="specs"><tbody>{p.specs.map(r => <tr key={r.label}><td>{r.label}</td><td>{r.value}</td></tr>)}</tbody></table></> : null}
            {needsSiteNotes(p, products) ? <div className="site-notes" role="note">
              <h2 className="h4">Important: before you book</h2>
              <ul>{siteNotes(p).map(n => <li key={n.title}><b>{n.title}.</b> {n.text}</li>)}</ul>
            </div> : null}
          </div>
          <div className="info info-body">
            {inPackages.length ? <><h2 className="h4">Included in these packages</h2><div className="chips">{inPackages.map(pk => <Link key={pk.slug} href={`/packages/${pk.slug}`}><span>{pk.name} →</span></Link>)}</div></> : null}
            {p.buy && !isForSale(p) && catalogue.buyMode === 'supplier' && p.buyUrl ? <div className="buy-new"><span>Prefer to own it? <b>Buy new: {money(p.buy)}</b>{p.buyNote ? ` (${p.buyNote})` : ''}</span><a className="buy-link" href={p.buyUrl} target="_blank" rel="noopener">Shop now →</a></div> : null}
            {p.buy && !isForSale(p) && catalogue.buyMode === 'shop' ? (() => { const shopItem = products[`buy-${p.slug}`] || Object.values(products).find(x => isForSale(x) && (x.related || [])[0] === p.slug); return <div className="buy-new"><span>Prefer to own it? <b>Buy one from us: {money(shopItem ? shopItem.buy : p.buy)}</b>{p.buyNote ? ` (${p.buyNote})` : ''}</span>{shopItem ? <Link className="buy-link" href={`/rental/${shopItem.slug}`}>Buy it →</Link> : <BuyButton slug={p.slug} name={p.name}/>}</div>; })() : null}
            {isForSale(p) ? (() => { const rental = products[p.slug.replace(/^buy-/, '')] || (p.related || []).map(s => products[s]).find(x => x && !isForSale(x) && x.price > 0); return rental && !isForSale(rental) && rental.price > 0 ? <div className="buy-new"><span>Only need it for an event? <b>Rent it from {money(rental.price)}/day</b></span><Link className="buy-link" href={`/rental/${rental.slug}`}>Rent me →</Link></div> : null; })() : null}
          </div>
        </PdpClient>
      </div>
      {!isForSale(p) ? <RentedTogether items={[p, ...related.filter(r => r.price > 0)].slice(0, 4).map(togetherItem)}/> : null}
      {related.length ? <section className="section" style={{ paddingTop: 10 }}><div className="wrap"><h2 className="sec-title">{isForSale(p) ? 'You may also like' : 'Related Rentals'}</h2><div className="carousel">{related.map(r => <ProductCard key={r.slug} p={r} ctx={ctx}/>)}</div></div></section> : null}
      <JsonLd data={rentalLd(p, cat?.name)}/>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, ...(cat ? [{ name: cat.name, path: `/rentals/${cat.slug}` }] : []), { name: p.name, path: `/rental/${p.slug}` }])}/>
    </main>
  );
}
