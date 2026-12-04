import './globals.css';
import Link from 'next/link';
import { getBaseUrl, getCatalogue, getGlobalStyles, getSocialLinks, isProductionDeploy, settingsWithDefaults, styleVars } from '@/lib/catalogue';
import { businessLd, JsonLd } from '@/lib/seo';
import { QuoteCount, QuoteProvider } from '@/components/QuoteProvider';
import { MainNav, OldLinkRedirect, SearchForm, ToTop } from '@/components/SiteChrome';
import { PrintsNavLink } from '@/components/Prints';

export async function generateMetadata() {
  const { settings: raw } = await getCatalogue();
  const s = settingsWithDefaults(raw);
  return {
    metadataBase: new URL(getBaseUrl()),
    title: { default: s.seo_title, template: `%s | ${s.site_name}` },
    description: s.seo_description,
    applicationName: s.site_name,
    robots: { index: isProductionDeploy, follow: isProductionDeploy },
    openGraph: { siteName: s.site_name, locale: 'en_CA', type: 'website' },
    verification: s.google_site_verification ? { google: s.google_site_verification } : undefined,
    formatDetection: { telephone: false },
  };
}

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#000000' };

export default async function RootLayout({ children }) {
  const [{ categories, settings: raw }, globalStyles, socialLinks] = await Promise.all([getCatalogue(), getGlobalStyles(), getSocialLinks()]);
  const s = settingsWithDefaults(raw);
  // Social links come from Admin › Social Links (fall back to the old settings fields).
  const NETS = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn']];
  const social = NETS.map(([k, label]) => { const v = socialLinks?.[k]; const url = v && v.enabled !== false ? v.url : s[`${k}_url`]; return [label, String(url || '').trim(), k]; }).filter(([, url]) => /^https?:\/\//.test(url));

  return (
    <html lang="en-CA">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Barlow+Condensed:ital,wght@0,700;0,800;0,900;1,800;1,900&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      </head>
      <body style={styleVars(globalStyles)}>
        <QuoteProvider>
          <OldLinkRedirect/>
          <div className="sample-bar" role="note"><div className="wrap">
            <p><b>This is a sample store, not a real rental company.</b> Built by Justin DeMatteis Shopify Studio to show what your store could look like. You can&apos;t rent or buy anything here.</p>
            <span className="sample-bar-btns">
              <a className="sample-btn" href="/shopify-studio#audit">Get a free store review</a>
              <a className="sample-btn sample-btn-2" href="/contact">Ask for a quote</a>
            </span>
          </div></div>
          <div className="topbar"><div className="wrap">
            <div className="side"><Link href="/quote">Quick Quote</Link></div>
            <div className="mid">{s.topbar_message}</div>
            <div className="side"><Link href="/how-it-works">How Renting Works</Link></div>
          </div></div>

          <header className="header"><div className="wrap">
            <Link href="/" className="logo" aria-label={`${s.site_name} home`}><b>RENT<i>&amp;</i>RALLY</b><small>{s.tagline}</small></Link>
            <SearchForm/>
            <div className="head-right">
              <Link href="/packages" className="hide-sm">Packages</Link>
              <Link href="/shop" className="hide-sm">Shop</Link>
              <Link href="/quote" className="quote-link" aria-label="Your quote">
                <svg width="30" height="26" viewBox="0 0 30 26" fill="none" stroke="#000" strokeWidth="2.2" aria-hidden="true"><path d="M1 2h4l3 15h16l3-10H7"/><circle cx="11" cy="22" r="2" fill="#000"/><circle cx="22" cy="22" r="2" fill="#000"/></svg>
                <QuoteCount/>
              </Link>
            </div>
          </div></header>

          <MainNav categories={categories.map(c => ({ slug: c.slug, name: c.name }))}/>

          {children}

          <footer className="footer"><div className="wrap">
            <div className="cols">
              <div>
                <Link href="/" className="logo"><b>RENT<i>&amp;</i>RALLY</b><small>{s.tagline}</small></Link>
                <div className="addr">
                  Serving {s.service_areas}<br/><br/>
                  Hours: {s.hours}<br/>{s.footer_note}
                  {s.phone || s.email ? <><br/><br/></> : null}
                  {s.phone ? <><a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a><br/></> : null}
                  {s.email ? <a href={`mailto:${s.email}`}>{s.email}</a> : null}
                </div>
              </div>
              <div><h2 className="h5">Rentals</h2><Link href="/packages">Packages</Link>{categories.map(c => <Link key={c.slug} href={`/rentals/${c.slug}`}>{c.name}</Link>)}<Link href="/shop">Shop (Buy &amp; Keep)</Link><PrintsNavLink/></div>
              <div><h2 className="h5">Support</h2><Link href="/quote">Request a Quote</Link><Link href="/how-it-works">How Renting Works</Link><Link href="/how-it-works#faq">FAQ</Link></div>
              <div><h2 className="h5">Service Areas</h2>{['Hamilton', 'Stoney Creek', 'Burlington', 'Niagara', 'GTA'].map(a => <span key={a} className="foot-area">{a}</span>)}</div>
              {social.length ? <div><h2 className="h5">Follow Us</h2><div className="foot-social">{social.map(([label, url, k]) => <a key={k} href={url} target="_blank" rel="noopener" aria-label={label} title={label}><SocialIcon k={k}/></a>)}</div></div> : <div/>}
            </div>
            <div className="copy"><span>© {new Date().getFullYear()} {s.site_name}</span><span>Quotes confirmed by our team, usually the same day.</span></div>
          </div></footer>

          <ToTop/>
        </QuoteProvider>
        <JsonLd data={businessLd({ ...s, sameAs: social.map(([, url]) => url) })}/>
      </body>
    </html>
  );
}

// Simple white line icons for the footer.
const ICONS = {
  facebook: 'M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1Z',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01',
  tiktok: 'M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.4 4.4 5 4.6',
  youtube: 'M22 8.5c-.2-1.6-1-2.6-2.6-2.8C17.2 5.4 12 5.4 12 5.4s-5.2 0-7.4.3C3 5.9 2.2 6.9 2 8.5a28 28 0 0 0 0 7c.2 1.6 1 2.6 2.6 2.8 2.2.3 7.4.3 7.4.3s5.2 0 7.4-.3c1.6-.2 2.4-1.2 2.6-2.8a28 28 0 0 0 0-7ZM10 9.5v5l4.5-2.5Z',
  linkedin: 'M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm5 6h4v2c.6-1.1 2-2.2 4-2.2 3.4 0 4 2.2 4 5.1V21h-4v-5.4c0-1.3 0-3-1.8-3S15 14 15 15.5V21h-4Z',
};
function SocialIcon({ k }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[k]}/></svg>;
}
