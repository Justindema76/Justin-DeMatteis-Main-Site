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

// Homepage: the demo stores banner goes right after the proof line (under the hero).
function HomeWithDemos({ data }) {
  const blocks = data?.content || [];
  const at = blocks.findIndex(b => b.type === 'BizProofBlock');
  const cut = at >= 0 ? at + 1 : Math.min(1, blocks.length);
  return <>
    <PageRenderer data={{ ...data, content: blocks.slice(0, cut) }}/>
    <DemoStoresBanner/>
    <PageRenderer data={{ ...data, content: blocks.slice(cut) }}/>
  </>;
}
