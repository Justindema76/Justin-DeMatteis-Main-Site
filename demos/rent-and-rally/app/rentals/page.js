import { getCatalogue } from '@/lib/catalogue';
import { isForSale } from '@/lib/periods';
import { breadcrumbLd, itemListLd, JsonLd, pageMeta } from '@/lib/seo';
import SearchListing from '@/components/SearchListing';

export const metadata = pageMeta({
  title: 'All Event & Promo Rentals',
  description: 'Browse every rental: tents, air dancers, giant inflatables, swooper flags, sidewalk signs and banner stands. Delivered and set up across Hamilton, Niagara and the GTA.',
  path: '/rentals',
  image: '/shopify-studio/rent-and-rally/img/gorilla-1.jpg',
});

export default async function AllRentalsPage() {
  const catalogue = await getCatalogue();
  const items = catalogue.products.filter(p => !isForSale(p));
  return (
    <main id="main">
      <SearchListing catalogue={catalogue}/>
      <JsonLd data={itemListLd(items, p => `/rental/${p.slug}`)}/>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'All Rentals', path: '/rentals' }])}/>
    </main>
  );
}
