'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Listing from './Listing';
import { isForSale } from '@/lib/periods';

// All Rentals and search results. The demo is static files, so the search runs in the browser.
const INTRO = 'Every rental is delivered, set up and picked up by our crew. Pick individual items or save with a rental package, then request a quote with your dates. We serve Hamilton, Stoney Creek, Burlington, Niagara and the GTA.';

function Inner({ catalogue, q }) {
  const catName = Object.fromEntries(catalogue.categories.map(c => [c.slug, c.name]));
  // All Rentals lists rentals only; Shop (buy & keep) items have their own page. Search covers both.
  let items = q ? catalogue.products : catalogue.products.filter(p => !isForSale(p));
  if (q) {
    const t = q.toLowerCase();
    items = items.filter(p => `${p.name} ${p.sku} ${p.description.join(' ')} ${p.features.join(' ')} ${catName[p.category] || ''}`.toLowerCase().includes(t));
  }
  return <Listing
    catalogue={catalogue}
    activeSlug={q ? '' : 'all'}
    crumb={q ? 'Search' : 'All Rentals'}
    title={q ? `Search results for “${q}”` : 'All Rentals'}
    note={`${items.length} item${items.length === 1 ? '' : 's'}`}
    intro={q ? '' : INTRO}
    items={items}
  />;
}

function WithQuery({ catalogue }) {
  const q = String(useSearchParams().get('q') || '').trim();
  return <Inner catalogue={catalogue} q={q}/>;
}

export default function SearchListing({ catalogue }) {
  return <Suspense fallback={<Inner catalogue={catalogue} q=""/>}><WithQuery catalogue={catalogue}/></Suspense>;
}
