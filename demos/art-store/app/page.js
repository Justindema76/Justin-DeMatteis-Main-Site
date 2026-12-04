import Link from 'next/link';
import { CollectionTiles, SizeTable } from '@/components/Shop';
import { BASE, MATERIALS, SIZES } from '@/lib/store';

export default function Home() {
  return <>
    <section className="hero" style={{ backgroundImage: `url(${BASE}/hero/drive-in-pop-v1.webp)` }}><div className="wrap">
      <div className="hero-copy">
        <h1>Pop art <em>prints.</em></h1>
        <p className="lead">Pop art by Justin DeMatteis.</p>
        <div className="hero-btns"><Link className="btn" href="/collections">Shop collections</Link><a className="btn ghost" href="#sizes">Sizes &amp; prices</a></div>
      </div>
    </div></section>


    <section className="section"><div className="wrap">
      <div className="sec-head"><h2 className="sec-title">All collections</h2></div>
      <CollectionTiles/>
    </div></section>



    <section className="section" id="sizes"><div className="wrap two">
      <div>
        <h2 className="sec-title">Sizes &amp; prices</h2>
        <SizeTable/>
        <p className="fine-left">Prices in CAD.</p>
      </div>
      <div className="mats">
        {MATERIALS.map(m => <div key={m.key} className="mat"><b>{m.label}</b><p>{m.note}. {SIZES.filter(s => s.material === m.key).map(s => s.size).join(' or ')}.</p></div>)}
      </div>
    </div></section>
  </>;
}
