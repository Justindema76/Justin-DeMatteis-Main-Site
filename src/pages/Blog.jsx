import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadBlogPosts, loadHubPosts } from '../lib/content';

// /blog is the hub for every site's articles. Each card links to the article's one home:
// own posts here, Shopify Tips under /shopify-studio/tips, consignment posts on justconsignin.com.
// Nothing is copied, so each article keeps its own canonical.
function Card({ post, label, href, external }) {
  return <article className="blog-card">
    <div className="shared-eyebrow">{label}</div>
    <h2>{post.title}</h2>
    {post.excerpt && <p>{post.excerpt}</p>}
    {external
      ? <a href={href} target="_blank" rel="noopener">Read on justconsignin.com ↗</a>
      : <Link to={href}>Read article →</Link>}
  </article>;
}

export default function Blog() {
  const [own, setOwn] = useState([]);
  const [hub, setHub] = useState({ tips: [], consign: [] });

  useEffect(() => {
    loadBlogPosts().then(setOwn).catch(() => setOwn([]));
    loadHubPosts().then(setHub).catch(() => setHub({ tips: [], consign: [] }));
  }, []);

  const empty = !own.length && !hub.tips.length && !hub.consign.length;

  return <main className="blog-page shared-wrap">
    <div className="shared-eyebrow">Blog</div>
    <h1>Shopify how-tos, consignment guides and project notes.</h1>
    {empty && <p className="shared-lead">No posts published yet.</p>}
    {own.length > 0 && <section>
      <div className="blog-grid">
        {own.map(post => <Card key={post.slug} post={post} label={post.category || 'Development'} href={`/blog/${post.slug}`} />)}
      </div>
    </section>}
    {hub.tips.length > 0 && <section>
      <h2>Shopify Tips</h2>
      <div className="blog-grid">
        {hub.tips.map(post => <Card key={post.slug} post={post} label="Shopify Tips" href={`/shopify-studio/tips/${post.slug}`} />)}
      </div>
    </section>}
    {hub.consign.length > 0 && <section>
      <h2>Consignment guides from JustConsignIn</h2>
      <div className="blog-grid">
        {hub.consign.map(post => <Card key={post.slug} post={post} label="JustConsignIn" href={`https://www.justconsignin.com/blog/${post.slug}`} external />)}
      </div>
    </section>}
  </main>;
}
