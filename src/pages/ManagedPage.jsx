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
