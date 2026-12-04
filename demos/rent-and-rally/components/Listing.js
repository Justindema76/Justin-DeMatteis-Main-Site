import Link from 'next/link';
import ListingCards from './ListingCards';
import { isForSale } from '@/lib/periods';

// Rentals page layout: category sidebar (chips on phones) + sortable cards.
export default function Listing({ catalogue, activeSlug = 'all', title, note, intro, items, crumb }) {
  const { categories, products, packages } = catalogue;
  const count = slug => products.filter(p => p.category === slug).length;
  return (
    <>
      <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>{crumb}</div>
      <div className="wrap listing">
        <aside className="side" aria-label="Categories">
          <h2 className="h4">Categories</h2>
          <Link href="/rentals" className={activeSlug === 'all' ? 'on' : ''}>All Rentals <span>{products.filter(p => !isForSale(p)).length}</span></Link>
          {categories.map(c => <Link key={c.slug} href={`/rentals/${c.slug}`} className={activeSlug === c.slug ? 'on' : ''}>{c.name} <span>{count(c.slug)}</span></Link>)}
          <Link href="/packages">Rental Packages <span>{packages.length}</span></Link>
        </aside>
        <div>
          <div className="catchips">
            <Link href="/rentals" className={activeSlug === 'all' ? 'on' : ''}>All</Link>
            {categories.map(c => <Link key={c.slug} href={`/rentals/${c.slug}`} className={activeSlug === c.slug ? 'on' : ''}>{c.name}</Link>)}
            <Link href="/packages">Packages</Link>
          </div>
          <ListingCards items={items} title={title} note={note}/>
          {intro ? <p className="seo-copy" style={{ marginTop: 26 }}>{intro}</p> : null}
        </div>
      </div>
    </>
  );
}
