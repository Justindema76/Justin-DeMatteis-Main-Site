import Link from 'next/link';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <h1>Page not found</h1>
      <p style={{ margin: '14px 0 22px', color: 'var(--grey)' }}>That rental may have moved. Try searching or browse everything we rent.</p>
      <p><Link className="btn btn-red" href="/rentals">Browse rentals</Link> <Link className="btn btn-line" href="/">Back to home</Link></p>
    </main>
  );
}
