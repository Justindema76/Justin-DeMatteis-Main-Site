import Link from 'next/link';
import { getCatalogue, productMap } from '@/lib/catalogue';
import { breadcrumbLd, itemListLd, JsonLd, pageMeta } from '@/lib/seo';
import { PackageCard } from '@/components/rrBlocks';

export async function generateMetadata() {
  const { packages } = await getCatalogue();
  return pageMeta({
    title: 'Event Rental Packages',
    description: 'Save with bundled event rental packages for grand openings, car lots, markets, sales events and parties. Delivered and set up across Hamilton, Niagara and the GTA.',
    path: '/packages',
    image: packages[0]?.image,
  });
}

export default async function PackagesPage() {
  const catalogue = await getCatalogue();
  const ctx = { Link, products: productMap(catalogue) };
  return (
    <main id="main" data-active="packages">
      <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>Rental Packages</div>
      <div className="wrap" style={{ paddingBottom: 40 }}>
        <div className="toolbar"><div><h1>Rental Packages</h1><div className="count-note">Bundled for the events we&apos;re asked about most. Every package can be customized.</div></div></div>
        <div className="pkgs">{catalogue.packages.map(pk => <PackageCard key={pk.slug} pk={pk} ctx={ctx}/>)}</div>
      </div>
      <JsonLd data={itemListLd(catalogue.packages, pk => `/packages/${pk.slug}`)}/>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Rental Packages', path: '/packages' }])}/>
    </main>
  );
}
