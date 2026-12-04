import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductGrid } from '@/components/Shop';
import { COLLECTIONS } from '@/lib/store';

export function generateStaticParams() {
  return [{ slug: 'all' }, ...COLLECTIONS.map(c => ({ slug: c.slug }))];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const c = COLLECTIONS.find(x => x.slug === slug);
  return { title: c ? `${c.name} prints` : 'All prints' };
}

export default async function CollectionPage({ params }) {
  const { slug } = await params;
  const c = COLLECTIONS.find(x => x.slug === slug);
  if (slug !== 'all' && !c) notFound();
  return <>
    <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>{c ? c.name : 'All prints'}</div>
    <ProductGrid collection={c?.name || ''} title={c ? c.name : 'All prints'}/>
  </>;
}
