import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MorePrints, ProductClient } from '@/components/Shop';
import { COLLECTIONS, PRODUCTS } from '@/lib/store';
import { DESCRIPTIONS } from '@/lib/descriptions';

export function generateStaticParams() {
  return PRODUCTS.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = PRODUCTS.find(x => x.slug === slug);
  return p ? { title: `${p.title} art print`, description: DESCRIPTIONS[p.slug] || `${p.title}, pop art by Justin DeMatteis.` } : {};
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = PRODUCTS.find(x => x.slug === slug);
  if (!p) notFound();
  const c = COLLECTIONS.find(x => x.name === p.collection);
  return <>
    <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>{c ? <><Link href={`/collections/${c.slug}`}>{c.name}</Link><span>›</span></> : null}{p.title}</div>
    <ProductClient p={p}/>
    <MorePrints p={p}/>
  </>;
}
