import './globals.css';
import Link from 'next/link';
import { CartCount, CartProvider } from '@/components/CartProvider';
import { DemoBar, MainNav, SearchForm } from '@/components/Shop';
import { STORE_NAME } from '@/lib/store';

export const metadata = {
  metadataBase: new URL('https://www.justindematteis.com'),
  title: { default: `${STORE_NAME} · Pop art prints`, template: `%s · ${STORE_NAME}` },
  description: 'Pop art prints by Justin DeMatteis. A Shopify Studio demo store.',
  // Demo store: kept out of Google.
  robots: { index: false, follow: true },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#000000' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-CA">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700;800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      </head>
      <body>
        <CartProvider>
          <DemoBar/>
          <header className="header"><div className="wrap">
            <MainNav/>
            <Link href="/" className="brand">Justin DeMatteis<small>Art Prints</small></Link>
            <SearchForm/>
            <Link href="/cart" className="cart-link" aria-label="Cart">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
              <CartCount/>
            </Link>
          </div></header>
          <main id="main">{children}</main>
          <footer className="footer"><div className="wrap">
            <div>
              <Link href="/" className="brand">Justin DeMatteis<small>Art Prints</small></Link>
              <p>Pop art by Justin DeMatteis.</p>
            </div>
            <div><h2>Shop</h2><Link href="/collections">All collections</Link><Link href="/#sizes">Sizes &amp; prices</Link><Link href="/cart">Cart</Link></div>
            <div><h2>Built by</h2><a href="/shopify-studio">Justin DeMatteis Shopify Studio</a><a href="/shopify-studio/gallery">The full gallery</a><a href="/shopify-studio#audit">Free store review</a></div>
          </div>
          <div className="wrap fine">A Shopify Studio demo store. Nothing is charged.</div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
