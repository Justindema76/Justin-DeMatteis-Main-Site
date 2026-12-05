// Page text written into each page file, so search engines see the real words and headings
// before any JavaScript runs. React replaces it with the full page as soon as the app starts.

const esc = v => String(v ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Props that are settings, not words people read.
const SKIP = /(^id$|url$|href|image|img|alt$|icon|background|^bg|size$|color|colour|style|variant|layout|align|theme|enabled|newtab|target|width|height|columns|anchor|class|video|embed|logo|^type$|mode$|slug|^note$)/i;
const HEAD = /(heading|title)$/i;
// Readable words: not an address, and not a lowercase setting value such as "light" or "medium".
const isWord = v => typeof v === 'string' && !!v.trim() && !/^(\/|#|https?:|mailto:|tel:)/.test(v.trim()) && !/^[a-z0-9_-]+$/.test(v.trim());

const rank = k => /eyebrow|label|tag/i.test(k) ? 0 : HEAD.test(k) ? 1 : /accent/i.test(k) ? 2 : 3;
const natural = (a, b) => rank(a) - rank(b) || a.localeCompare(b, 'en', { numeric: true });

// One block's props → headings, paragraphs and internal links.
function blockHtml(props, seen) {
  const out = [];
  const links = [];
  const keys = Object.keys(props || {}).sort(natural);
  for (const k of keys) {
    const v = props[k];
    if (Array.isArray(v)) {
      for (const item of v) {
        if (item && typeof item === 'object') out.push(blockHtml(item.props || item, seen));
        else if (isWord(item) && !seen.has(item)) { seen.add(item); out.push(`<p>${esc(item)}</p>`); }
      }
      continue;
    }
    if (v && typeof v === 'object') { out.push(blockHtml(v, seen)); continue; }
    if (typeof v !== 'string') continue;
    if (/url$/i.test(k) && v.startsWith('/') && !v.startsWith('//')) {
      if (v === '/experience') continue;
      const text = props[k.replace(/Url$/, 'Text')] || props[k.replace(/LinkUrl$/, 'LinkText')] || props[k.replace(/Url$/, 'Title')];
      if (typeof text === 'string' && text.trim() && !seen.has(`link:${v}`)) seen.add(`link:${v}`), links.push(`<li><a href="${esc(v)}">${esc(text.replace(/\s*[→›]\s*$/, ''))}</a></li>`);
      continue;
    }
    if (SKIP.test(k) || /text$/i.test(k) && /button|link|cta/i.test(k)) continue;
    if (!isWord(v) || seen.has(v)) continue;
    seen.add(v);
    if (HEAD.test(k)) {
      const accent = typeof props.accent === 'string' && props.accent.trim() ? ` ${props.accent.trim()}` : '';
      if (seen.has(v + accent)) continue; // already the page's main heading
      seen.add(v + accent);
      out.push(`<h2>${esc(v + accent)}</h2>`);
    } else if (!/accent/i.test(k)) out.push(`<p>${esc(v)}</p>`);
  }
  if (links.length) out.push(`<ul>${links.join('')}</ul>`);
  return out.filter(Boolean).join('');
}

// Admin page (blocks) → HTML.
export function blocksHtml(blocks = [], seen = new Set()) {
  return blocks.map(b => blockHtml(b?.props || {}, seen)).join('');
}

// Plain object of text sections (work / software project pages) → HTML.
export function sectionsHtml(sections) {
  if (!sections || typeof sections !== 'object') return '';
  return blockHtml(sections, new Set());
}

// Short Markdown (Shopify Tips) → HTML.
export function markdownHtml(md = '') {
  const inline = s => esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const out = [];
  let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of String(md).split('\n')) {
    const line = raw.trim();
    if (!line) { close(); continue; }
    let m;
    if ((m = line.match(/^(#{2,4})\s+(.*)/))) { close(); const n = Math.min(m[1].length, 3); out.push(`<h${n}>${inline(m[2])}</h${n}>`); }
    else if ((m = line.match(/^(?:[-*]|\d+\.)\s+(.*)/))) {
      const tag = /^\d/.test(line) ? 'ol' : 'ul';
      if (list !== tag) { close(); out.push(`<${tag}>`); list = tag; }
      out.push(`<li>${inline(m[1])}</li>`);
    } else { close(); out.push(`<p>${inline(line)}</p>`); }
  }
  close();
  return out.join('');
}

const NAV = [['/', 'Home'], ['/services', 'Services'], ['/work', 'Work'], ['/shopify-studio', 'Shopify Studio'], ['/about', 'About'], ['/contact', 'Contact']];

// Wrap the page words and put them inside <div id="root">.
export function withBody(html, { h1, intro = '', body = '' }) {
  const nav = `<nav aria-label="Main"><ul>${NAV.map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></nav>`;
  const main = `<main class="prerender">${nav}<h1>${esc(h1)}</h1>${intro ? `<p>${esc(intro)}</p>` : ''}${body}</main>`;
  return html.replace('<div id="root"></div>', `<div id="root">${main}</div>`);
}

export const firstHeading = blocks => {
  for (const b of blocks || []) {
    const p = b?.props || {};
    if (typeof p.heading === 'string' && p.heading.trim()) return `${p.heading}${p.accent ? ` ${p.accent}` : ''}`.trim();
    if (typeof p.title === 'string' && p.title.trim()) return p.title.trim();
  }
  return '';
};

// A full HTML page (Studio pages kept as HTML files) → its headings, paragraphs and list items only.
// The page's own h1 becomes an h2, since the page file already has its main heading.
export function htmlText(html = '') {
  const clean = String(html)
    .replace(/<(script|style|svg|nav|header|footer|form|noscript|template)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const out = [];
  const seen = new Set();
  for (const m of clean.matchAll(/<(h[1-4]|p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = m[2].replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text || text.length < 3 || seen.has(text)) continue;
    seen.add(text);
    const tag = m[1].toLowerCase();
    const t = tag === 'h1' ? 'h2' : tag;
    out.push(t === 'li' ? `<p>${text}</p>` : `<${t}>${text}</${t}>`);
  }
  return out.join('');
}
