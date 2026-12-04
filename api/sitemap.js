// /sitemap.xml (vercel.json rewrite). The build writes every fixed page to /sitemap-pages.xml;
// this adds Shopify Tips whose scheduled time has passed, so each tip joins the sitemap on its
// own day without a new deploy.
const BASE = 'https://www.justindematteis.com';
const SUPABASE_URL = 'https://nowsajdmbpxvlvrhopjg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AZbVouJ6gN00dQGdZwPjog_GTQR0J-w';
const xml = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default async function handler(req, res) {
  let base = '';
  try {
    const r = await fetch(`${BASE}/sitemap-pages.xml`);
    if (r.ok) base = await r.text();
  } catch { /* fall through */ }
  if (!base.includes('<urlset')) base = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n`;

  let tips = [];
  try {
    const now = new Date().toISOString();
    const r = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?select=slug,published_at,updated_at&site_key=eq.shopifystudio&status=eq.published&published_at=lte.${encodeURIComponent(now)}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    if (r.ok) tips = await r.json();
  } catch { /* keep the fixed pages */ }

  const extra = (Array.isArray(tips) ? tips : [])
    .map(t => ({ loc: `${BASE}/shopify-studio/tips/${t.slug}`, lastmod: t.updated_at || t.published_at }))
    .filter(t => !base.includes(`<loc>${xml(t.loc)}</loc>`))
    .map(t => `  <url>\n    <loc>${xml(t.loc)}</loc>\n    <lastmod>${new Date(t.lastmod || Date.now()).toISOString()}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`)
    .join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=600');
  res.status(200).send(extra ? base.replace('</urlset>', `${extra}\n</urlset>`) : base);
}
