import { Link } from 'react-router-dom';
import './biz.css';

// Business homepage sections (2026-11-28), built to match the ChatGPT homepage design
// (Downloads/website-preview.html). Each one is a page-builder block, so every word, link and
// colour choice is edited in the admin (Pages → Home). Same markup lives in the admin builder
// (features/site-builder/bizBlocks.jsx) so the editor preview matches the website.
// A button or link set to "#start-project" opens the site's Start a Project form.

export const BIZ_BLOCKS = ['BizHeroBlock', 'BizProofBlock', 'BizServicesBlock', 'BizStudioBlock', 'BizProjectsBlock', 'BizStepsBlock', 'BizAboutBlock', 'BizResourcesBlock', 'BizCtaBlock'];

function Go({ to = '#', className = '', children }) {
  if (!to) return null;
  if (to === '#start-project') {
    return <a href="#start-project" className={className} onClick={e => { e.preventDefault(); window.dispatchEvent(new Event('site:open-project-request')); }}>{children}</a>;
  }
  if (/^https?:\/\//i.test(to)) return <a href={to} className={className} target="_blank" rel="noreferrer">{children}</a>;
  if (to.startsWith('#')) return <a href={to} className={className}>{children}</a>;
  return <Link to={to} className={className}>{children}</Link>;
}

const nums = n => Array.from({ length: n }, (_, i) => i + 1);
const Intro = ({ p }) => <div className="biz-intro">
  {p.eyebrow && <div className="biz-eyebrow">{p.eyebrow}</div>}
  {p.heading && <h2>{p.heading}</h2>}
  {p.text && <p>{p.text}</p>}
</div>;

function Hero(p) {
  return <section className="biz-hero"><div className="biz-wrap biz-hero-grid">
    <div>
      <div className="biz-eyebrow">{p.eyebrow}</div>
      <h1>{p.heading}</h1>
      <p>{p.text}</p>
      <div className="biz-actions">
        <Go className="biz-btn" to={p.primaryButtonUrl}>{p.primaryButtonText}</Go>
        <Go className="biz-btn biz-btn-ghost" to={p.secondaryButtonUrl}>{p.secondaryButtonText}</Go>
      </div>
    </div>
    <div className="biz-dashboard" aria-label="Illustrative business systems">
      <div className="biz-dash-top"><i/><i/><i/><span>{p.dashTitle}</span></div>
      <div className="biz-dash-body">
        {nums(4).map(i => <div className="biz-dash-card" key={i}>
          <small>{p[`card${i}Label`]}</small><b>{p[`card${i}Title`]}</b>
          {i === 1 ? <div className="biz-bars"><i style={{height:'25%'}}/><i style={{height:'55%'}}/><i style={{height:'45%'}}/><i style={{height:'78%'}}/><i style={{height:'90%'}}/></div>
            : <p>{String(p[`card${i}Text`] || '').split('\n').map((line, k) => <span key={k}>{line}<br/></span>)}</p>}
        </div>)}
      </div>
    </div>
  </div></section>;
}

function Proof(p) {
  return <div className="biz-proof"><div className="biz-wrap">{nums(4).map(i => p[`item${i}`] ? <span key={i}>{p[`item${i}`]}</span> : null)}</div></div>;
}

function Services(p) {
  return <section className="biz-section" id={p.anchorId || undefined}><div className="biz-wrap">
    <Intro p={p}/>
    <div className="biz-grid">{nums(6).filter(i => p[`card${i}Title`]).map(i => <article className="biz-card" key={i} id={p[`card${i}Anchor`] || undefined}>
      <span className="biz-num">{p[`card${i}Label`]}</span>
      <h3>{p[`card${i}Title`]}</h3>
      <p>{p[`card${i}Text`]}</p>
      <Go className="biz-link" to={p[`card${i}LinkUrl`]}>{p[`card${i}LinkText`]}</Go>
    </article>)}</div>
  </div></section>;
}

function Studio(p) {
  return <section className="biz-section biz-studio"><div className="biz-wrap">
    <div>
      <div className="biz-eyebrow">{p.eyebrow}</div>
      <h2>{String(p.heading || '').split('\n').map((line, k, all) => <span key={k}>{line}{k < all.length - 1 && <br/>}</span>)}</h2>
      <p>{p.text}</p>
      <div className="biz-actions">
        <Go className="biz-btn biz-btn-gold" to={p.primaryButtonUrl}>{p.primaryButtonText}</Go>
        <Go className="biz-btn biz-btn-gold" to={p.secondaryButtonUrl}>{p.secondaryButtonText}</Go>
      </div>
    </div>
    <div className="biz-era-grid" aria-label="Decade design styles">
      {nums(4).map(i => <Go key={i} className={`biz-era biz-era-${i}`} to={p[`era${i}Url`] || '/shopify-studio'}><small>{p.eraLabel || 'DESIGN ERA'}</small>{p[`era${i}`]}</Go>)}
    </div>
  </div></section>;
}

function Projects(p) {
  return <section className="biz-section biz-paper" id={p.anchorId || undefined}><div className="biz-wrap">
    <Intro p={p}/>
    <div className="biz-projects">{nums(4).filter(i => p[`project${i}Title`]).map(i => <article className={`biz-project biz-project-${i}`} key={i}>
      <div className="biz-visual">
        {p[`project${i}Image`]
          ? <img src={p[`project${i}Image`]} alt={p[`project${i}Title`]} loading="lazy"/>
          : <div className="biz-mock"><strong>{p[`project${i}Mock`] || p[`project${i}Title`]}</strong><div className="biz-stripe"/><div className="biz-tiles"><i/><i/><i/></div></div>}
      </div>
      <div className="biz-project-info">
        <span className="biz-tag">{p[`project${i}Tag`]}</span>
        <h3>{p[`project${i}Title`]}</h3>
        <p>{p[`project${i}Text`]}</p>
        <Go className="biz-link" to={p[`project${i}Url`]}>{p[`project${i}LinkText`]}</Go>
      </div>
    </article>)}</div>
    <div className="biz-actions"><Go className="biz-btn biz-btn-outline" to={p.buttonUrl}>{p.buttonText}</Go></div>
  </div></section>;
}

function Steps(p) {
  return <section className="biz-section"><div className="biz-wrap">
    <Intro p={p}/>
    <div className="biz-steps">{nums(4).filter(i => p[`step${i}Title`]).map(i => <div className="biz-step" key={i}>
      <b>{String(i).padStart(2, '0')}</b><h3>{p[`step${i}Title`]}</h3><p>{p[`step${i}Text`]}</p>
    </div>)}</div>
  </div></section>;
}

function About(p) {
  return <section className="biz-section biz-paper biz-about"><div className="biz-wrap">
    <div>
      <div className="biz-eyebrow">{p.eyebrow}</div>
      <h2>{p.heading}</h2>
      <p>{p.text}</p>
      <Go className="biz-link" to={p.linkUrl}>{p.linkText}</Go>
    </div>
    <div className="biz-about-panel"><h3>{p.panelTitle}</h3><p>{p.panelText}</p><strong>{p.panelNote}</strong></div>
  </div></section>;
}

function Resources(p) {
  return <section className="biz-section"><div className="biz-wrap">
    <Intro p={p}/>
    <div className="biz-grid">{nums(3).filter(i => p[`card${i}Title`]).map(i => <article className="biz-card" key={i}>
      <span className="biz-num">{p[`card${i}Label`]}</span>
      <h3>{p[`card${i}Title`]}</h3>
      <Go className="biz-link" to={p[`card${i}LinkUrl`]}>{p[`card${i}LinkText`]}</Go>
    </article>)}</div>
  </div></section>;
}

function Cta(p) {
  return <section className="biz-section biz-cta"><div className="biz-wrap">
    <div className="biz-eyebrow">{p.eyebrow}</div>
    <h2>{p.heading}</h2>
    <p>{p.text}</p>
    <div className="biz-actions">
      <Go className="biz-btn" to={p.primaryButtonUrl}>{p.primaryButtonText}</Go>
      <Go className="biz-btn biz-btn-ghost" to={p.secondaryButtonUrl}>{p.secondaryButtonText}</Go>
    </div>
  </div></section>;
}

const RENDER = { BizHeroBlock: Hero, BizProofBlock: Proof, BizServicesBlock: Services, BizStudioBlock: Studio, BizProjectsBlock: Projects, BizStepsBlock: Steps, BizAboutBlock: About, BizResourcesBlock: Resources, BizCtaBlock: Cta };

export function BizBlock({ type, p }) {
  const Render = RENDER[type];
  return Render ? <div className="biz">{<Render {...p}/>}</div> : null;
}
