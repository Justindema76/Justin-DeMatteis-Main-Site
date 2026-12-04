import Link from 'next/link';
import { CollectionTiles } from '@/components/Shop';

export const metadata = { title: 'All collections' };

export default function Collections() {
  return <>
    <div className="wrap crumbs"><Link href="/">Home</Link><span>›</span>All collections</div>
    <div className="wrap" style={{ paddingBottom: 60 }}>
      <div className="toolbar"><h1>All collections</h1></div>
      <CollectionTiles/>
    </div>
  </>;
}
