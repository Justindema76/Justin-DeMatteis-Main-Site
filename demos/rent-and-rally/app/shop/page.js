import Link from 'next/link';
import { getCatalogue } from '@/lib/catalogue';
import { isForSale } from '@/lib/periods';
import { pageMeta } from '@/lib/seo';
import ListingCards from '@/components/ListingCards';
import { PrintsShelf } from '@/components/Prints';

export const metadata = pageMeta({
  title: 'Shop: Buy & Keep',
  description: 'Buy event and promo gear to keep: air dancers, inflatables, tents, signs, pennants and bows.',
  path: '/shop',
});

// Shop (buy & keep): everything sold rather than rented, plus Art prints while they're switched on.
export default async function ShopPage() {
  const catalogue = await getCatalogue();
  const items = catalogue.products.filter(isForSale);
  return (
    <main id="main" data-active="shop">
      <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>Shop</div>
      <div className="wrap">
        <ListingCards items={items} title="Shop: Buy & Keep" note={`${items.length} item${items.length === 1 ? '' : 's'} to buy and keep`}/>
        <p className="seo-copy" style={{ marginTop: 26 }}>Prefer to own it? Everything here is yours to keep. Pick up for free or we deliver. Need it for one event only? Most of it can be rented too.</p>
      </div>
      <PrintsShelf/>
    </main>
  );
}
