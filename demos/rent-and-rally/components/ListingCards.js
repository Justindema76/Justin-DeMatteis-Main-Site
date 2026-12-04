'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ProductCard } from './rrBlocks';

// The cards are rendered with the page (so Google sees them); sorting happens in the browser.
export default function ListingCards({ items, title, note }) {
  const [sort, setSort] = useState('pos');
  const sorted = useMemo(() => {
    const list = [...items];
    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    if (sort === 'high') list.sort((a, b) => b.price - a.price);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [items, sort]);
  return (
    <>
      <div className="toolbar">
        <div><h1>{title}</h1><div className="count-note">{note}</div></div>
        <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="pos">Sort: Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <div className="cards">
        {sorted.length ? sorted.map(p => <ProductCard key={p.slug} p={p} ctx={{ Link }}/>) : <p>No rentals match that search. Try “tent”, “flag” or “inflatable”.</p>}
      </div>
    </>
  );
}
