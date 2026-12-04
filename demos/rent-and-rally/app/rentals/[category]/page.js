import { notFound } from 'next/navigation';
import { getCatalogue } from '@/lib/catalogue';
import { breadcrumbLd, itemListLd, JsonLd, pageMeta } from '@/lib/seo';
import Listing from '@/components/Listing';

export async function generateStaticParams() {
  const { categories } = await getCatalogue();
  return categories.map(c => ({ category: c.slug }));
}

async function load(params) {
  const { category } = await params;
  const catalogue = await getCatalogue();
  const cat = catalogue.categories.find(c => c.slug === category);
  return { catalogue, cat };
}

export async function generateMetadata({ params }) {
  const { catalogue, cat } = await load(params);
  if (!cat) return { title: 'Not found', robots: { index: false } };
  const count = catalogue.products.filter(p => p.category === cat.slug).length;
  return pageMeta({
    title: cat.seoTitle || `${cat.name} Rentals`,
    description: cat.seoDescription || `${cat.name} for rent in Hamilton, Niagara and the GTA. ${cat.blurb} ${count} rental${count === 1 ? '' : 's'}, delivered and set up.`,
    path: `/rentals/${cat.slug}`,
    image: cat.image,
  });
}

export default async function CategoryPage({ params }) {
  const { catalogue, cat } = await load(params);
  if (!cat) notFound();
  const items = catalogue.products.filter(p => p.category === cat.slug);
  return (
    <main id="main" data-active={cat.slug}>
      <Listing
        catalogue={catalogue}
        activeSlug={cat.slug}
        crumb={cat.name}
        title={cat.name}
        note={`${items.length} item${items.length === 1 ? '' : 's'}${cat.blurb ? ` · ${cat.blurb}` : ''}`}
        intro={`Rent ${cat.name.toLowerCase()} for grand openings, sales events, markets and parties. Delivery, setup and pickup across Hamilton, Stoney Creek, Burlington, Niagara and the GTA.`}
        items={items}
      />
      <JsonLd data={itemListLd(items, p => `/rental/${p.slug}`)}/>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'All Rentals', path: '/rentals' }, { name: cat.name, path: `/rentals/${cat.slug}` }])}/>
    </main>
  );
}
