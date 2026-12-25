import { useEffect, useMemo, useRef, useState } from 'react';
import { loadBlogPosts, loadHubPosts } from '../lib/content';
import { BLOG_STYLE, HUB_STYLE, hubListHtml, wireTipFilters } from '../features/shopify-studio/home/studioBlog';

// /blog is the hub for every site's articles, in the same layout as the Shopify Tips page.
// Each card links to the article's one home: Shopify Tips under /shopify-studio/tips,
// consignment posts on justconsignin.com. Nothing is copied, so each keeps its own canonical.
export default function Blog() {
  const [data, setData] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    Promise.all([loadBlogPosts().catch(() => []), loadHubPosts().catch(() => ({ tips: [], consign: [] }))])
      .then(([own, hub]) => setData({ own: own || [], ...hub }));
  }, []);

  const html = useMemo(() => BLOG_STYLE + HUB_STYLE + (data
    ? hubListHtml(data)
    : '<div class="tp tp-hub"><section class="tp-sec"><div class="tp-wrap"><p>Loading…</p></div></section></div>'), [data]);

  useEffect(() => (data && rootRef.current ? wireTipFilters(rootRef.current) : undefined), [data, html]);

  return <main className="tp-hub-page" ref={rootRef} dangerouslySetInnerHTML={{ __html: html }} />;
}
