'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { PrintsNavLink } from './Prints';

function SearchInner() {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const [q, setQ] = useState('');
  useEffect(() => { setQ(pathname === '/rentals' ? params.get('q') || '' : ''); }, [pathname, params]);
  return (
    <form className="search" role="search" onSubmit={e => { e.preventDefault(); const t = q.trim(); router.push(t ? `/rentals?q=${encodeURIComponent(t)}` : '/rentals'); }}>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search rentals by keyword or SKU..." aria-label="Search rentals" name="q"/>
      <button aria-label="Search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
    </form>
  );
}

export function SearchForm() {
  return <Suspense fallback={<form className="search" role="search" action="/rentals"><input name="q" placeholder="Search rentals by keyword or SKU..." aria-label="Search rentals"/><button aria-label="Search">⌕</button></form>}><SearchInner/></Suspense>;
}

// Highlights the section you're in. Product pages pass their category through data-active on <main>.
export function MainNav({ categories }) {
  const pathname = usePathname();
  const [active, setActive] = useState('');
  useEffect(() => {
    const fromPage = document.querySelector('main')?.dataset.active;
    if (fromPage) return setActive(fromPage);
    if (pathname === '/rentals') return setActive('all');
    if (pathname.startsWith('/rentals/')) return setActive(pathname.split('/')[2]);
    if (pathname.startsWith('/packages')) return setActive('packages');
    if (pathname.startsWith('/how-it-works')) return setActive('how');
    if (pathname.startsWith('/shop')) return setActive('shop');
    if (pathname.startsWith('/print')) return setActive('prints');
    setActive('');
  }, [pathname]);
  const on = key => (active === key ? 'active' : '');
  return (
    <nav className="mainnav" aria-label="Rental categories"><div className="wrap">
      <Link href="/rentals" className={`all ${on('all')}`}><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M0 1h18M0 7h18M0 13h18" stroke="#000" strokeWidth="2"/></svg>All Rentals</Link>
      <Link href="/packages" className={on('packages')}>Packages</Link>
      {categories.map(c => <Link key={c.slug} href={`/rentals/${c.slug}`} className={on(c.slug)}>{c.name}</Link>)}
      <Link href="/shop" className={on('shop')}>Shop (Buy &amp; Keep)</Link>
      <PrintsNavLink className={on('prints')}/>
      <Link href="/how-it-works" className={on('how')}>How It Works</Link>
    </div></nav>
  );
}

export function ToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <button className={`totop ${show ? 'show' : ''}`} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>▲</button>;
}

// Links to the first version of the site used #/ addresses. Send them to the real pages.
export function OldLinkRedirect() {
  const router = useRouter();
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith('#/')) return;
    const [path, query] = hash.slice(1).split('?');
    const [first, second] = path.split('/').filter(Boolean);
    const q = new URLSearchParams(query || '').get('q');
    const target = !first ? '/'
      : first === 'rentals' ? (q ? `/rentals?q=${encodeURIComponent(q)}` : second && second !== 'all' ? `/rentals/${second}` : '/rentals')
      : first === 'item' && second ? `/rental/${second}`
      : first === 'package' && second ? `/packages/${second}`
      : first === 'packages' ? '/packages'
      : first === 'quote' ? '/quote'
      : first === 'how' ? '/how-it-works'
      : '/';
    router.replace(target);
  }, [router]);
  return null;
}
