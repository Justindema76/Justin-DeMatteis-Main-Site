import fs from 'node:fs/promises';
import path from 'node:path';
import { SERVICES } from '../src/lib/services.js';
import { blocksHtml, firstHeading, htmlText, markdownHtml, sectionsHtml, withBody } from './prerender-body.mjs';
import { infoPageHtml } from '../src/features/shopify-studio/home/infoPages.js';
import { BRAND_RULES, BUSINESS_DEFAULTS, DESIGNS, PAGE_SEO, designSeo, pageSeo, studioSchema } from '../src/features/shopify-studio/studioSite.js';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const BASE = 'https://www.justindematteis.com';
const SITE_KEY = 'justindematteis';
const DEFAULT_OG_IMAGE = `${BASE}/images/site/og-share.jpg`;
const SUPABASE_URL = 'https://nowsajdmbpxvlvrhopjg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AZbVouJ6gN00dQGdZwPjog_GTQR0J-w';

const routeMeta = {
  '/': {
    title: 'Justin DeMatteis | Web Development, E-commerce & Custom Software in Ontario',
    description: 'Custom websites, e-commerce stores, software applications and business automation for Canadian businesses. Hamilton, Ontario developer. Start a project.',
    type: 'ProfilePage',
  },
  '/work': {
    title: 'Web, Shopify & Ecommerce Work | Justin DeMatteis',
    description: 'Selected work by Justin DeMatteis across Shopify, ecommerce, custom web applications, internal tools and real business workflows.',
    type: 'CollectionPage',
  },
  // /work/justconsignin 301s to /ai-development/justconsignin (vercel.json): one case study page, not two.
  '/work/jill-and-the-beanstalk': {
    title: 'Jill & The Beanstalk Case Study | Shopify SEO & Ecommerce Growth',
    description: 'Shopify ecommerce, SEO, content, search visibility and growth work by Justin DeMatteis for Jill & The Beanstalk.',
    type: 'WebPage',
    projectName: 'Jill & The Beanstalk',
  },
  '/work/wheels-automotive': {
    title: 'Wheels Automotive Case Study | Adobe Commerce & Magento B2B',
    description: 'Adobe Commerce and Magento B2B ecommerce case study covering frontend work, PageBuilder, QA, SEO, product content and launch support.',
    type: 'WebPage',
    projectName: 'Wheels Automotive Dealer Supplies',
  },
  '/work/wordpress-websites': {
    title: 'WordPress Website Projects | Elementor, SEO & Responsive Development',
    description: 'WordPress and Elementor client website work by Justin DeMatteis, including responsive builds, forms, SEO, content integration and ongoing support.',
    type: 'WebPage',
    projectName: 'WordPress Client Websites',
  },
  '/about': {
    title: 'About Justin DeMatteis | Developer, Product Builder & Ecommerce',
    description: 'Justin DeMatteis combines an engineering and manufacturing background with web development, ecommerce, Shopify, Adobe Commerce and AI-assisted product development.',
    type: 'ProfilePage',
  },
  '/skills': {
    title: 'Skills | Justin DeMatteis — Web Development, E-commerce & Software',
    description: 'Front-end, back-end, Shopify, Adobe Commerce, WordPress, SEO and business software skills used on real client projects in Ontario.',
    type: 'ProfilePage',
  },
  '/ai-development': {
    title: 'AI-Assisted Software Development | Justin DeMatteis',
    description: 'How Justin DeMatteis uses AI for research, architecture, prototyping, coding, debugging and iteration while keeping product decisions human-led.',
    type: 'WebPage',
  },
  '/blog': {
    title: 'Blog: Shopify How-Tos & Consignment Guides | Justin DeMatteis',
    description: 'Shopify how-to guides for Canadian stores, consignment guides from JustConsignIn, and notes from building practical software products.',
    type: 'Blog',
  },
  '/contact': {
    title: 'Contact Justin DeMatteis | Web & Ecommerce Developer',
    description: 'Contact Justin DeMatteis about web development, ecommerce, Shopify, product development, collaboration and selected projects.',
    type: 'ContactPage',
  },
};

const esc = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const xml = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&apos;');

function personSchema() {
  return {
    '@type': 'Person',
    '@id': `${BASE}/#person`,
    name: 'Justin DeMatteis',
    url: BASE,
    jobTitle: 'Web & Mobile Developer',
    description: 'Developer, product builder and ecommerce specialist building practical digital products around real business workflows.',
    knowsAbout: [
      'Web Development',
      'Mobile Development',
      'Shopify',
      'Shopify POS',
      'Ecommerce',
      'Adobe Commerce',
      'Magento',
      'React',
      'JavaScript',
      'TypeScript',
      'Node.js',
      'Supabase',
      'Artificial Intelligence assisted software development'
    ],
  };
}

function baseGraph(route, meta) {
  const graph = [
    personSchema(),
    {
      '@type': 'WebSite',
      '@id': `${BASE}/#website`,
      url: `${BASE}/`,
      name: 'Justin DeMatteis — JUST INNOVATE.',
      inLanguage: 'en-CA',
      author: { '@id': `${BASE}/#person` },
    },
    {
      '@type': meta.type || 'WebPage',
      '@id': `${BASE}${route === '/' ? '/' : route}#webpage`,
      url: `${BASE}${route === '/' ? '/' : route}`,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en-CA',
      isPartOf: { '@id': `${BASE}/#website` },
      about: { '@id': `${BASE}/#person` },
      // Google requires mainEntity on a ProfilePage (Search Console: Missing field "mainEntity").
      ...(meta.type === 'ProfilePage' ? { mainEntity: { '@id': `${BASE}/#person` } } : {}),
    },
  ];

  if (meta.projectName) {
    graph.push({
      '@type': 'CreativeWork',
      '@id': `${BASE}${route}#project`,
      name: meta.projectName,
      description: meta.description,
      url: `${BASE}${route}`,
      creator: { '@id': `${BASE}/#person` },
      mainEntityOfPage: { '@id': `${BASE}${route}#webpage` },
      inLanguage: 'en-CA',
    });
  }

  if (route !== '/') {
    const crumbs = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
    ];
    if (route.startsWith('/work/')) {
      crumbs.push({ '@type': 'ListItem', position: 2, name: 'Work', item: `${BASE}/work` });
      crumbs.push({ '@type': 'ListItem', position: 3, name: meta.projectName || meta.title.split('|')[0].trim(), item: `${BASE}${route}` });
    } else if (route.startsWith('/shopify-studio/')) {
      // Home › Shopify Studio › (Shopify Tips ›) page
      crumbs.push({ '@type': 'ListItem', position: 2, name: 'Shopify Studio', item: `${BASE}/shopify-studio` });
      if (route.startsWith('/shopify-studio/tips/')) crumbs.push({ '@type': 'ListItem', position: 3, name: 'Shopify Tips', item: `${BASE}/shopify-studio/tips` });
      crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: meta.title.split('|')[0].trim(), item: `${BASE}${route}` });
    } else {
      crumbs.push({ '@type': 'ListItem', position: 2, name: meta.title.split('|')[0].trim(), item: `${BASE}${route}` });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs,
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

function seoBlock(route, meta, schema, robots = 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1', image = DEFAULT_OG_IMAGE) {
  const canonical = `${BASE}${route === '/' ? '/' : route}`;
  return `<!-- SEO:START -->
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:site_name" content="Justin DeMatteis — JUST INNOVATE." />
    <meta property="og:locale" content="en_CA" />
    <meta property="og:type" content="${meta.ogType || 'website'}" />
    <meta property="og:title" content="${esc(meta.title)}" />
    <meta property="og:description" content="${esc(meta.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${esc(image)}" />${image === DEFAULT_OG_IMAGE ? `
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="627" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(meta.title)}" />
    <meta name="twitter:description" content="${esc(meta.description)}" />
    <meta name="twitter:image" content="${esc(image)}" />
    <script id="route-schema" type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
    <!-- SEO:END -->`;
}

async function supabase(table, query) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!response.ok) return [];
  const data = await response.json().catch(() => []);
  return Array.isArray(data) ? data : [];
}

async function writeRoute(route, html) {
  if (route === '/') {
    await fs.writeFile(path.join(DIST, 'index.html'), html);
    return;
  }

  const dir = path.join(DIST, route.replace(/^\//, ''));
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'index.html'), html);
}

const sourceHtml = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
const marker = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;

const pages = await supabase(
  'site_pages',
  `select=page_id,path,updated_at,content&site_key=eq.${encodeURIComponent(SITE_KEY)}`
);
const pageLastmod = new Map(pages.map(p => [p.path, p.updated_at]));
// Admin pages: blocks (for the page words) and the SEO fields saved in the admin (page settings).
const pageContent = new Map(pages.map(p => [p.path, p.content || {}]));
const HOME_H1 = 'Justin DeMatteis: web development, e-commerce and custom software in Hamilton, Ontario';
function adminPage(route) {
  const content = pageContent.get(route) || {};
  const props = content.root?.props || {};
  let blocks = Array.isArray(content.content) ? content.content : [];
  if (route === '/') blocks = blocks.filter(b => b.type !== 'BizHeroBlock'); // not shown on the homepage
  return { blocks, seoTitle: props.seoTitle?.trim(), seoDescription: props.seoDescription?.trim(), ogImage: props.ogImage?.trim() };
}

const workPosts = await supabase(
  'work_posts',
  `select=slug,title,work_type,company,excerpt,featured_image,project_url,tags,seo_title,seo_description,og_image,published_at,updated_at,sections&site_key=eq.${encodeURIComponent(SITE_KEY)}&status=eq.published&order=published_at.desc`
);

const dynamicWorkRoutes = new Set(workPosts.map(post => `/work/${post.slug}`));

const blogs = await supabase(
  'blog_posts',
  `select=slug,title,excerpt,seo_title,seo_description,featured_image,published_at,updated_at&site_key=eq.${encodeURIComponent(SITE_KEY)}&status=eq.published&order=published_at.desc`
);

// /blog hub: cards that link to other sites' articles at their own home (see src/pages/Blog.jsx).
const hubNow = new Date().toISOString();
const hubTips = await supabase('blog_posts', `select=slug,title,excerpt&site_key=eq.shopifystudio&status=eq.published&published_at=lte.${encodeURIComponent(hubNow)}&order=published_at.desc`);
const hubConsign = await supabase('blog_posts', `select=slug,title,excerpt&site_key=eq.justconsignin&status=eq.published&published_at=lte.${encodeURIComponent(hubNow)}&order=published_at.desc`);
const hubEsc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hubList = (title, posts, href) => posts.length ? `<section><h2>${title}</h2><ul>${posts.map(p => `<li><a href="${href(p)}">${hubEsc(p.title)}</a>${p.excerpt ? ` ${hubEsc(p.excerpt)}` : ''}</li>`).join('')}</ul></section>` : '';
const hubBody = hubList('Shopify Tips', hubTips, p => `/shopify-studio/tips/${p.slug}`)
  + hubList('Consignment guides from JustConsignIn', hubConsign, p => `https://www.justconsignin.com/blog/${p.slug}`);

const aiPosts = await supabase(
  'ai_posts',
  `select=slug,title,excerpt,featured_image,seo_title,seo_description,published_at,updated_at,sections&site_key=eq.${encodeURIComponent(SITE_KEY)}&status=eq.published&order=published_at.desc`
);

const sitemapEntries = [];

for (let [route, meta] of Object.entries(routeMeta)) {
  if (dynamicWorkRoutes.has(route)) continue;
  // SEO fields filled in the admin win over the built-in ones.
  const admin = adminPage(route);
  meta = { ...meta, title: admin.seoTitle || meta.title, description: admin.seoDescription || meta.description };
  const schema = baseGraph(route, meta);
  const emptyBlog = route === '/blog' && !blogs.length && !hubTips.length && !hubConsign.length;
  const html = sourceHtml.replace(marker, seoBlock(route, meta, schema, emptyBlog ? 'noindex,follow' : undefined, admin.ogImage || DEFAULT_OG_IMAGE));
  const h1 = route === '/' ? HOME_H1 : firstHeading(admin.blocks) || meta.title.split('|')[0].trim();
  await writeRoute(route, withBody(html, { h1, intro: meta.description, body: blocksHtml(admin.blocks, new Set([h1])) + (route === '/blog' ? hubBody : '') }));
  if (emptyBlog) continue;
  sitemapEntries.push({
    loc: `${BASE}${route === '/' ? '/' : route}`,
    lastmod: pageLastmod.get(route) || new Date().toISOString(),
    priority: route === '/' ? '1.0' : route === '/work' ? '0.9' : '0.7',
  });
}

// Service pages (/services, /services/:slug). Wording lives in src/lib/services.js.
{
  const servicesMeta = {
    title: 'Services: Websites, E-commerce, Custom Software & Automation | Justin DeMatteis',
    description: 'Website development, e-commerce, custom applications, business automation, SEO and website management for Canadian businesses. Hamilton, Ontario.',
  };
  const idx = baseGraph('/services', { ...servicesMeta, type: 'CollectionPage' });
  idx['@graph'].push({
    '@type': 'ItemList', '@id': `${BASE}/services#list`,
    itemListElement: SERVICES.map((sv, n) => ({ '@type': 'ListItem', position: n + 1, url: `${BASE}/services/${sv.slug}`, name: sv.title })),
  });
  const svcList = `<ul>${SERVICES.map(sv => `<li><h2><a href="/services/${sv.slug}">${sv.title}</a></h2><p>${sv.intro}</p></li>`).join('')}</ul>`;
  await writeRoute('/services', withBody(sourceHtml.replace(marker, seoBlock('/services', servicesMeta, idx)), { h1: 'What I can build for your business', intro: servicesMeta.description, body: svcList }));
  sitemapEntries.push({ loc: `${BASE}/services`, lastmod: new Date().toISOString(), priority: '0.9' });
  for (const sv of SERVICES) {
    const route = `/services/${sv.slug}`;
    const meta = { title: `${sv.title} | Justin DeMatteis`, description: sv.seo, type: 'WebPage' };
    const g = baseGraph(route, meta);
    // Breadcrumb: Home › Services › service
    g['@graph'] = g['@graph'].filter(n => n['@type'] !== 'BreadcrumbList');
    g['@graph'].push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${BASE}/services` },
      { '@type': 'ListItem', position: 3, name: sv.title, item: `${BASE}${route}` },
    ] });
    g['@graph'].push({
      '@type': 'Service', '@id': `${BASE}${route}#service`, name: sv.title, serviceType: sv.title,
      description: sv.intro, url: `${BASE}${route}`, provider: { '@id': `${BASE}/#person` },
      areaServed: { '@type': 'Country', name: 'Canada' },
      hasOfferCatalog: { '@type': 'OfferCatalog', name: `${sv.title} services`, itemListElement: sv.includes.map(([name, text]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description: text } })) },
    });
    const svcBody = `<h2>${sv.title} services</h2><ul>${sv.includes.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ul>`
      + `<h2>Related work</h2><ul>${sv.work.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul>`
      + `<h2>More services</h2><ul>${SERVICES.filter(o => o !== sv).map(o => `<li><a href="/services/${o.slug}">${o.title}</a></li>`).join('')}</ul>`;
    await writeRoute(route, withBody(sourceHtml.replace(marker, seoBlock(route, meta, g)), { h1: sv.title, intro: sv.intro, body: svcBody }));
    sitemapEntries.push({ loc: `${BASE}${route}`, lastmod: new Date().toISOString(), priority: '0.8' });
  }
}

// Shopify Studio: settings saved in the admin (SEO overrides, business details, pricing).
const studioRows = await supabase('site_settings', `select=value&site_key=eq.${encodeURIComponent(SITE_KEY)}&key=eq.global_shopify-studio&limit=1`);
const studioSettings = studioRows[0]?.value || {};
const PRICING_DEFAULTS = JSON.parse(await fs.readFile(path.join(ROOT, 'src/features/shopify-studio/pricingDefaults.json'), 'utf8'));
const studioPricing = studioSettings.pricing?.services?.length ? studioSettings.pricing : PRICING_DEFAULTS;
const studioGraph = (route, meta, extra = {}) => {
  const graph = baseGraph(route, { ...meta, type: 'WebPage', ...extra });
  graph['@graph'].push(studioSchema(studioSettings, studioPricing));
  graph['@graph'].find(n => n['@id'] === `${BASE}${route}#webpage`).about = { '@id': `${BASE}/shopify-studio#business` };
  return graph;
};

// Shopify Tips (Studio how-to guides; its own site_key in the admin). Scheduled posts appear once their time passes.
// Every published tip gets its page file now (scheduled ones too, so they open with the right title on
// their day); only tips already live go in the sitemap here. api/sitemap.js adds the rest on their day.
const allStudioPosts = await supabase('blog_posts', 'select=slug,title,excerpt,body,seo_title,seo_description,featured_image,author_name,published_at,updated_at,content_blocks,status&site_key=eq.shopifystudio&status=eq.published&order=published_at.desc');
const isLive = p => !p.published_at || new Date(p.published_at) <= new Date();
const studioPosts = allStudioPosts.filter(isLive);

// Page words for the Studio pages, from the same files and data the pages use.
const studioHomeFile = await fs.readFile(path.join(ROOT, 'src/features/shopify-studio/home/home.html'), 'utf8');
const caseStudyFile = await fs.readFile(path.join(ROOT, 'src/features/shopify-studio/home/case-study.html'), 'utf8');
const h = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const designList = `<h2>Store designs by decade</h2><ul>${DESIGNS.map(d => `<li><h3><a href="/shopify-studio/${d.key}">${h(d.label)}: ${h(d.style)}</a></h3><p>A ${h(d.look)} look, a fit for ${h(d.fit)}.</p></li>`).join('')}</ul>`;
const priceText = c => c.price ? `: $${h(c.price)}${c.unit ? h(c.unit) : ''}${c.billing ? ` ${h(c.billing)}` : ''}` : '';
const pricingHtml = (studioPricing.services || []).map(sv => `<h2>${h(sv.name)}</h2>${sv.intro ? `<p>${h(sv.intro)}</p>` : ''}<ul>${(sv.cards || []).map(c => `<li><h3>${h(c.name)}${priceText(c)}</h3>${c.who ? `<p>${h(c.who)}</p>` : ''}${c.highlights ? `<ul>${String(c.highlights).split('\n').filter(Boolean).map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>`).join('');
const studioHomeHtml = designList + `<h2>Services</h2><ul>${(studioPricing.services || []).map(sv => `<li><a href="/shopify-studio/pricing">${h(sv.name)}</a>${sv.intro ? `: ${h(sv.intro)}` : ''}</li>`).join('')}</ul><p><a href="/shopify-studio/case-study">Read the Jill &amp; The Beanstalk case study</a></p>`;

// Fixed Studio pages (main, pricing, case study, about, privacy, terms, blog list once it has posts).
// Addresses that now redirect elsewhere (vercel.json) get no page file and stay out of the sitemap.
const REDIRECTED = new Set(['/shopify-studio/gallery']);
for (const route of Object.keys(PAGE_SEO)) {
  if (REDIRECTED.has(route)) continue;
  const meta = pageSeo(route, studioSettings);
  // Empty blog: the page still exists (no 404), but stays out of Google until the first article.
  if (route === '/shopify-studio/tips' && !studioPosts.length) {
    await writeRoute(route, sourceHtml.replace(marker, seoBlock(route, meta, studioGraph(route, meta), 'noindex,follow', meta.image || DEFAULT_OG_IMAGE)));
    continue;
  }
  const extra = route === '/shopify-studio/case-study' ? { projectName: 'Jill & The Beanstalk' } : {};
  const infoKey = { '/shopify-studio/about': 'about', '/shopify-studio/privacy': 'privacy', '/shopify-studio/terms': 'terms' }[route];
  const studioBody = route === '/shopify-studio' ? htmlText(studioHomeFile) + studioHomeHtml
    : route === '/shopify-studio/pricing' ? pricingHtml
    : route === '/shopify-studio/case-study' ? htmlText(caseStudyFile)
    : infoKey ? htmlText(infoPageHtml(studioHomeFile, infoKey, studioSettings)) : '';
  const tipList = route === '/shopify-studio/tips' ? `<ul>${studioPosts.map(p => `<li><h2><a href="/shopify-studio/tips/${p.slug}">${p.title}</a></h2><p>${p.excerpt || ''}</p></li>`).join('')}</ul>` : '';
  await writeRoute(route, withBody(sourceHtml.replace(marker, seoBlock(route, meta, studioGraph(route, meta, extra), undefined, meta.image || DEFAULT_OG_IMAGE)), { h1: meta.title.split('|')[0].trim(), intro: meta.description, body: studioBody + tipList }));
  sitemapEntries.push({ loc: `${BASE}${route}`, lastmod: new Date().toISOString(), priority: route === '/shopify-studio' ? '0.9' : /privacy|terms/.test(route) ? '0.3' : '0.7' });
}

for (const post of allStudioPosts) {
  const route = `/shopify-studio/tips/${post.slug}`;
  const extras = post.content_blocks && !Array.isArray(post.content_blocks) ? post.content_blocks : {};
  const meta = { title: `${post.seo_title || post.title} | Shopify Studio`, description: post.seo_description || post.excerpt || '', ogType: 'article' };
  const schema = studioGraph(route, meta);
  schema['@graph'].push({
    '@type': 'BlogPosting', '@id': `${BASE}${route}#article`, headline: post.title, description: meta.description,
    datePublished: post.published_at, dateModified: post.updated_at || post.published_at, image: post.featured_image || undefined,
    author: { '@type': 'Person', name: post.author_name || 'Justin DeMatteis' }, publisher: { '@id': `${BASE}/shopify-studio#business` },
    mainEntityOfPage: { '@id': `${BASE}${route}#webpage` }, inLanguage: 'en-CA',
  });
  const faq = (Array.isArray(extras.faq) ? extras.faq : []).filter(f => f?.q && f?.a);
  if (faq.length) schema['@graph'].push({ '@type': 'FAQPage', '@id': `${BASE}${route}#faq`, mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const html = sourceHtml.replace(marker, seoBlock(route, meta, schema, undefined, extras.ogImage || post.featured_image || DEFAULT_OG_IMAGE));
  const faqHtml = faq.length ? `<h2>Questions</h2>${faq.map(f => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')}` : '';
  const tipPage = withBody(html, { h1: post.title, intro: post.excerpt || '', body: markdownHtml(post.body) + faqHtml });
  await writeRoute(route, extras.canonical ? tipPage.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${esc(extras.canonical)}" />`) : tipPage);
  if (isLive(post)) sitemapEntries.push({ loc: `${BASE}${route}`, lastmod: post.updated_at || post.published_at || new Date().toISOString(), priority: '0.6' });
}

// Design showcase pages: each describes its own style; new designs are picked up from DESIGNS.
const STUDIO_ERAS = DESIGNS.map(d => d.key);
for (const design of DESIGNS) {
  const route = `/shopify-studio/${design.key}`;
  const meta = designSeo(design, studioSettings);
  await writeRoute(route, withBody(sourceHtml.replace(marker, seoBlock(route, meta, studioGraph(route, meta), undefined, meta.image || DEFAULT_OG_IMAGE)), { h1: meta.title.split('|')[0].trim(), intro: meta.description, body: `<p>A ${h(design.look)} Shopify store design, a fit for ${h(design.fit)}.</p><p><a href="/shopify-studio/pricing">See Shopify Studio pricing</a></p>` + designList }));
  sitemapEntries.push({ loc: `${BASE}${route}`, lastmod: new Date().toISOString(), priority: '0.6' });
}
// Built-in Shopify Studio data for the ChatGPT / content API (Supabase function "studio-api"),
// so it always matches what the website ships with. Saved admin settings take priority over this.
await fs.mkdir(path.join(DIST, 'shopify-studio'), { recursive: true });
await fs.writeFile(path.join(DIST, 'shopify-studio', 'studio-data.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  business: BUSINESS_DEFAULTS,
  brandRules: BRAND_RULES,
  designs: DESIGNS.map(({ key, label, style, look, fit }) => ({ key, label, style, look, fit, url: `${BASE}/shopify-studio/${key}` })),
  pricing: PRICING_DEFAULTS,
}, null, 1));

// Demo store (static file public/shopify-studio/store.html, served at /shopify-studio/store by cleanUrls).
sitemapEntries.push({ loc: `${BASE}/shopify-studio/store`, lastmod: new Date().toISOString(), priority: '0.5' });
// Old case-study addresses point at the new case study page.
{
  const route = '/shopify-studio/case-study';
  const meta = pageSeo(route, studioSettings);
  const block = sourceHtml.replace(marker, seoBlock(route, meta, studioGraph(route, meta, { projectName: 'Jill & The Beanstalk' }), undefined, meta.image || DEFAULT_OG_IMAGE));
  await writeRoute('/shopify-studio/jill-and-the-beanstalk', block);
  for (const era of STUDIO_ERAS) await writeRoute(`/shopify-studio/jill-and-the-beanstalk/${era}`, block);
}

// Products with their own website: the case study here points to that site as the product's main home.
const OFFICIAL_SITES = { justconsignin: { name: 'JustConsignIn', url: 'https://www.justconsignin.com/' } };
function officialSiteHtml(slug) {
  const site = OFFICIAL_SITES[slug];
  return site ? `<p>This page is the build story. For features, pricing and the free plan, go to the official ${site.name} website: <a href="${site.url}">${site.url.replace(/^https:\/\/|\/$/g, '')}</a>.</p>` : '';
}

// Software project pages (/ai-development/:slug, shown under My Work). Without a page file Vercel answers 404.
for (const post of aiPosts) {
  const route = `/ai-development/${post.slug}`;
  const meta = {
    title: post.seo_title || `${post.title} | Justin DeMatteis`,
    description: post.seo_description || post.excerpt || 'Software project by Justin DeMatteis.',
    ogType: 'article',
  };
  await writeRoute(route, withBody(sourceHtml.replace(marker, seoBlock(route, meta, baseGraph(route, meta), undefined, post.featured_image || DEFAULT_OG_IMAGE)), { h1: post.title, intro: post.excerpt || '', body: officialSiteHtml(post.slug) + sectionsHtml(post.sections) }));
  sitemapEntries.push({ loc: `${BASE}${route}`, lastmod: post.updated_at || post.published_at || new Date().toISOString(), priority: '0.6' });
}

for (const post of workPosts) {
  const route = `/work/${post.slug}`;
  const canonical = `${BASE}${route}`;
  const meta = {
    title: post.seo_title || `${post.title} | Justin DeMatteis`,
    description: post.seo_description || post.excerpt || 'Portfolio case study by Justin DeMatteis.',
    ogType: 'article',
  };
  const image = post.og_image || post.featured_image || undefined;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      personSchema(),
      {
        '@type': 'CreativeWork',
        '@id': `${canonical}#project`,
        name: post.title,
        description: meta.description,
        url: canonical,
        image,
        creator: { '@id': `${BASE}/#person` },
        about: post.work_type || undefined,
        keywords: Array.isArray(post.tags) ? post.tags.join(', ') : undefined,
        datePublished: post.published_at || undefined,
        dateModified: post.updated_at || post.published_at || undefined,
        mainEntityOfPage: canonical,
        inLanguage: 'en-CA',
        sameAs: post.project_url || undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
          { '@type': 'ListItem', position: 2, name: 'Work', item: `${BASE}/work` },
          { '@type': 'ListItem', position: 3, name: post.company || post.title, item: canonical },
        ],
      },
    ],
  };
  const html = sourceHtml.replace(marker, seoBlock(route, meta, schema, undefined, image || DEFAULT_OG_IMAGE));
  await writeRoute(route, withBody(html, { h1: post.title, intro: post.excerpt || '', body: sectionsHtml(post.sections) }));
  sitemapEntries.push({
    loc: canonical,
    lastmod: post.updated_at || post.published_at || new Date().toISOString(),
    priority: '0.8',
  });
}

for (const post of blogs) {
  const route = `/blog/${post.slug}`;
  const meta = {
    title: post.seo_title || `${post.title} | Justin DeMatteis`,
    description: post.seo_description || post.excerpt || 'Development article by Justin DeMatteis.',
    ogType: 'article',
  };
  const canonical = `${BASE}${route}`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      personSchema(),
      {
        '@type': 'BlogPosting',
        '@id': `${canonical}#article`,
        headline: post.title,
        description: meta.description,
        url: canonical,
        mainEntityOfPage: canonical,
        author: { '@id': `${BASE}/#person` },
        datePublished: post.published_at || undefined,
        dateModified: post.updated_at || post.published_at || undefined,
        image: post.featured_image || undefined,
        inLanguage: 'en-CA',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
        ],
      },
    ],
  };
  await writeRoute(route, sourceHtml.replace(marker, seoBlock(route, meta, schema)));
  sitemapEntries.push({
    loc: canonical,
    lastmod: post.updated_at || post.published_at || new Date().toISOString(),
    priority: '0.6',
  });
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map(entry => `  <url>
    <loc>${xml(entry.loc)}</loc>
    <lastmod>${xml(new Date(entry.lastmod).toISOString())}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${entry.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
// Served at /sitemap.xml by api/sitemap.js, which adds scheduled Shopify Tips once they go live.
await fs.writeFile(path.join(DIST, 'sitemap-pages.xml'), sitemap);

const rssItems = blogs.map(post => {
  const url = `${BASE}/blog/${post.slug}`;
  return `  <item>
    <title>${xml(post.title)}</title>
    <link>${xml(url)}</link>
    <guid>${xml(url)}</guid>
    <description>${xml(post.excerpt || post.seo_description || '')}</description>
    ${post.published_at ? `<pubDate>${new Date(post.published_at).toUTCString()}</pubDate>` : ''}
  </item>`;
}).join('\n');

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>Justin DeMatteis Development Blog</title>
  <link>${BASE}/blog</link>
  <description>Development notes, project case studies and lessons from building practical software products.</description>
  <language>en-ca</language>
${rssItems}
</channel>
</rss>
`;
await fs.writeFile(path.join(DIST, 'rss.xml'), rss);

const notFoundMeta = {
  title: 'Page Not Found | Justin DeMatteis',
  description: 'The requested page could not be found.',
};
const notFoundSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Page Not Found',
  url: `${BASE}/404`,
};
await fs.writeFile(
  path.join(DIST, '404.html'),
  sourceHtml.replace(marker, seoBlock('/404', notFoundMeta, notFoundSchema, 'noindex,nofollow'))
);

console.log(`SEO generated: ${Object.keys(routeMeta).length} static pages, ${workPosts.length} work posts, ${blogs.length} blog posts, sitemap, RSS and 404.`);