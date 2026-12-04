import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCatalogue, packageListPrice, productMap } from '@/lib/catalogue';
import { breadcrumbLd, JsonLd, packageLd, pageMeta } from '@/lib/seo';
import PdpClient from '@/components/PdpClient';
import { money, money0, PackageCard } from '@/components/rrBlocks';

// The choices each rental in the package offers (which dancer, flag slogan, hardware...).
// Up to 3 of a rental: a choice for each one. More than that: one choice for all of them,
// with any day-rate extra multiplied by how many there are.
function packageOptions(pk, products) {
  const out = [];
  for (const item of pk.items) {
    const p = products[item.product];
    if (!p?.options?.length) continue;
    const each = item.qty <= 3;
    const units = each ? item.qty : 1;
    for (let u = 1; u <= units; u += 1) {
      const prefix = item.qty === 1 ? p.name : each ? `${p.name} #${u}` : `${p.name} (all ${item.qty})`;
      for (const o of p.options) {
        out.push({
          ...o,
          label: `${prefix}: ${o.label}`,
          ...(o.when ? { when: { option: `${prefix}: ${o.when.option}`, has: o.when.has } } : {}),
          values: o.values.map(({ img, ...v }) => ({
            ...v,
            ...(img && p.images[img - 1] ? { src: p.images[img - 1] } : {}),
            v: each ? v.v : v.v.replace(/\+\$(\d+(?:\.\d+)?)/g, (m, n) => `+$${Math.round(Number(n) * item.qty * 100) / 100}`),
          })),
        });
      }
    }
  }
  // "Add more": extra pieces of anything in the package, at the same discount as the package.
  const list = pk.items.reduce((sum, i) => sum + (products[i.product]?.price || 0) * i.qty, 0);
  const ratio = list > pk.price && pk.price > 0 ? pk.price / list : 1;
  // In the package, then the add-ons picked in the admin, then other rentals from the same
  // categories (e.g. a 10' x 20' tent beside a 10' x 10'). Rentals only, up to 10.
  const inPkg = pk.items.map(i => products[i.product]).filter(p => p?.price > 0);
  const cats = new Set(inPkg.map(p => p.category));
  const seen = new Set();
  const extras = [...inPkg, ...(pk.addons || []).map(a => products[a]), ...Object.values(products).filter(p => cats.has(p.category))]
    .filter(p => p?.price > 0 && !seen.has(p.slug) && seen.add(p.slug))
    .slice(0, 10);
  if (extras.length) {
    const pct = Math.round((1 - ratio) * 100);
    out.push({
      label: pct > 0 ? `Add more (${pct}% off, same as the package)` : 'Add more',
      style: 'count',
      hint: 'Add more pieces or other rentals at the package discount. Tell us colours or slogans for the extras in the notes.',
      values: extras.map(p => ({ v: `${inPkg.includes(p) ? 'Extra' : 'Add'} ${p.name} (+$${Math.round(p.price * ratio)}/day)` })),
    });
  }
  return out;
}

export async function generateStaticParams() {
  const { packages } = await getCatalogue();
  return packages.map(pk => ({ slug: pk.slug }));
}

async function load(params) {
  const { slug } = await params;
  const catalogue = await getCatalogue();
  return { catalogue, pk: catalogue.packages.find(x => x.slug === slug) };
}

export async function generateMetadata({ params }) {
  const { catalogue, pk } = await load(params);
  if (!pk) return { title: 'Not found', robots: { index: false } };
  const products = productMap(catalogue);
  const pieces = pk.items.reduce((s, i) => s + i.qty, 0);
  return pageMeta({
    title: pk.seoTitle || `${pk.name} Rental Package`,
    description: pk.seoDescription || `${pk.name}: ${pieces} pieces from ${money0(pk.price)}/day, including ${pk.items.slice(0, 3).map(i => products[i.product]?.name).filter(Boolean).join(', ')}. Delivered and set up in Hamilton, Niagara and the GTA.`,
    path: `/packages/${pk.slug}`,
    image: pk.image,
  });
}

export default async function PackagePage({ params }) {
  const { catalogue, pk } = await load(params);
  if (!pk) notFound();
  const products = productMap(catalogue);
  const list = packageListPrice(pk, products);
  const images = [pk.image, ...pk.items.map(i => products[i.product]?.images?.[0])].filter((s, i, a) => s && a.indexOf(s) === i);
  const others = catalogue.packages.filter(x => x.slug !== pk.slug).slice(0, 3);
  const ctx = { Link, products };

  return (
    <main id="main" data-active="packages">
      <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span><Link href="/packages">Rental Packages</Link><span>›</span>{pk.name}</div>
      <div className="wrap pdp">
        <PdpClient kind="pkg" item={{ slug: pk.slug, name: pk.name, price: pk.price, options: packageOptions(pk, products) }} images={images}>
          <div className="info info-head">
            <h1>{pk.name}</h1>
            <div className="sku">Package · {pk.items.reduce((s, i) => s + i.qty, 0)} pieces</div>
            <div className="price">{money(pk.price)} <small>/ day</small></div>
            <div className="tiers">
              <div>1 day<b>{money0(pk.price)}</b></div>
              <div>1 week<b>{money0(pk.price * 4)}</b><small className="save">save 43%</small></div>
              <div>Separately<b style={{ textDecoration: 'line-through', color: 'var(--grey)' }}>{money0(list)}</b></div>
            </div>
          </div>
          <div className="info info-top">
            <h2 className="h4">What&apos;s included</h2>
            <div className="included">{pk.items.map(i => {
              const p = products[i.product];
              return (
                <Link key={i.product} className="inc-row" href={`/rental/${p.slug}`}>
                  <img src={p.images[0] || ''} alt=""/>
                  <div><b>{p.name}</b><span>{p.features[0] ? `${p.features[0]} · ` : ''}View details →</span></div>
                  <span className="q">× {i.qty}</span>
                </Link>
              );
            })}</div>
            {list > pk.price ? <p><b style={{ color: 'var(--red)' }}>You save {money0(list - pk.price)} per day</b> compared to renting each piece separately. Delivery, setup and pickup are included in your quote.</p> : null}
          </div>
          <div className="info info-body">
            {pk.description ? <p>{pk.description}</p> : null}
            {pk.goodFor.length ? <><h2 className="h4">Great for</h2><div className="chips">{pk.goodFor.map(g => <span key={g}>{g}</span>)}</div></> : null}
            <h2 className="h4">Customize it</h2>
            <p>Need more of anything in this package? Use <b>Add more</b> in the booking box: extras get the same package discount. Want something that isn&apos;t in the package? Add that rental to your quote too, and we&apos;ll put it all together.</p>
          </div>
        </PdpClient>
      </div>
      {others.length ? <section className="section" style={{ paddingTop: 10 }}><div className="wrap"><h2 className="sec-title">Other Packages</h2><div className="pkgs">{others.map(o => <PackageCard key={o.slug} pk={o} ctx={ctx}/>)}</div></div></section> : null}
      <JsonLd data={packageLd(pk, products)}/>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Rental Packages', path: '/packages' }, { name: pk.name, path: `/packages/${pk.slug}` }])}/>
    </main>
  );
}
