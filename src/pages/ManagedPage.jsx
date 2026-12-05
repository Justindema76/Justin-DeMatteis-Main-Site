import { useEffect, useState } from 'react';
import { loadPublishedPage } from '../lib/content';
import PageRenderer from '../components/PageRenderer';
import { SalesNoticePopup } from '../components/SalesNotice';
import DemoStoresBanner from '../components/DemoStoresBanner';

export default function ManagedPage({ pageId }) {
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setPage(null);
    setError('');
    loadPublishedPage(pageId)
      .then(value => { if (active) setPage(value); })
      .catch(err => { if (active) setError(err.message || 'Unable to load page'); });
    return () => { active = false; };
  }, [pageId]);

  // SEO fields filled in the admin (page settings) win over the built-in title and description.
  useEffect(() => {
    const props = page?.content?.root?.props || {};
    const setMeta = (sel, value) => { const el = document.head.querySelector(sel); if (el && value) el.setAttribute('content', value); };
    if (props.seoTitle?.trim()) {
      document.title = props.seoTitle.trim();
      setMeta('meta[property="og:title"]', props.seoTitle.trim());
      setMeta('meta[name="twitter:title"]', props.seoTitle.trim());
    }
    if (props.seoDescription?.trim()) {
      setMeta('meta[name="description"]', props.seoDescription.trim());
      setMeta('meta[property="og:description"]', props.seoDescription.trim());
      setMeta('meta[name="twitter:description"]', props.seoDescription.trim());
    }
    if (props.ogImage?.trim()) setMeta('meta[property="og:image"]', props.ogImage.trim());
  }, [page]);

  if (error) return <main className="status-page"><h1>Unable to load this page.</h1><p>{error}</p></main>;
  if (!page) return <main className="status-page"><p>Loading…</p></main>;
  return <>
    {pageId === 'home' ? <HomeWithDemos data={page.content}/> : <PageRenderer data={page.content}/>}
    {pageId === 'contact' ? <SalesNoticePopup/> : null}
  </>;
}

// Homepage: the showcase banner is the top of the page (the old hero block is not shown),
// then the proof line and the rest of the page.
function HomeWithDemos({ data }) {
  const blocks = (data?.content || []).filter(b => b.type !== 'BizHeroBlock');
  return <>
    <DemoStoresBanner/>
    <PageRenderer data={{ ...data, content: blocks }}/>
  </>;
}
