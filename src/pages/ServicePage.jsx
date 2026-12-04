import { Link, useParams } from 'react-router-dom';
import { BizBlock } from '../components/BizBlocks';
import { SERVICES, findService, serviceUrl } from '../lib/services';
import '../components/biz.css';

const STEPS = {
  eyebrow: 'The process', heading: 'How we work together',
  step1Title: 'Discover', step1Text: 'Understand your business, needs and goals.',
  step2Title: 'Plan', step2Text: 'Define the scope, solution and pricing.',
  step3Title: 'Build', step3Text: 'Develop, test and refine your solution.',
  step4Title: 'Support', step4Text: 'Launch and continue improving.',
};

const CTA = {
  eyebrow: 'Let’s build something useful', heading: 'Have a project in mind?',
  text: 'Tell me what your business needs. We can work out the right solution together.',
  primaryButtonUrl: '#start-project', primaryButtonText: 'Start a Project →',
  secondaryButtonUrl: '/contact', secondaryButtonText: 'Contact me',
};

const openForm = e => { e.preventDefault(); window.dispatchEvent(new Event('site:open-project-request')); };

function Header({ eyebrow, title, text, button }) {
  return <div className="biz"><section className="biz-hero biz-svc-head"><div className="biz-wrap">
    <div className="biz-intro">
      <div className="biz-eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
    <div className="biz-actions">
      <a href="#start-project" className="biz-btn" onClick={openForm}>Start a Project →</a>
      {button && <Link className="biz-btn biz-btn-ghost" to={button[1]}>{button[0]}</Link>}
    </div>
  </div></section></div>;
}

export function ServicesIndex() {
  const p = { eyebrow: 'Services', heading: 'Every service', text: 'Pick a service to see what is included.' };
  SERVICES.forEach((s, i) => Object.assign(p, {
    [`card${i + 1}Label`]: s.label, [`card${i + 1}Title`]: s.title, [`card${i + 1}Text`]: s.intro,
    [`card${i + 1}LinkUrl`]: serviceUrl(s), [`card${i + 1}LinkText`]: 'See this service →',
  }));
  return <main>
    <Header eyebrow="Services" title="What I can build for your business" text="From a new website to a complete business management system, choose the solution that fits your needs." />
    <BizBlock type="BizServicesBlock" p={{ ...p, eyebrow: '', heading: '', text: '' }} />
    <BizBlock type="BizStepsBlock" p={STEPS} />
    <BizBlock type="BizCtaBlock" p={CTA} />
  </main>;
}

export default function ServicePage() {
  const { slug } = useParams();
  const s = findService(slug);
  if (!s) return <main className="status-page"><h1>Page not found.</h1></main>;

  const inc = { eyebrow: 'What’s included', heading: `${s.title} services`, text: '' };
  s.includes.forEach(([t, x], i) => Object.assign(inc, { [`card${i + 1}Label`]: String(i + 1).padStart(2, '0'), [`card${i + 1}Title`]: t, [`card${i + 1}Text`]: x }));

  const work = { eyebrow: 'Related work', heading: 'See it in real projects', text: '' };
  s.work.forEach(([t, url], i) => Object.assign(work, { [`card${i + 1}Label`]: 'Project', [`card${i + 1}Title`]: t, [`card${i + 1}LinkUrl`]: url, [`card${i + 1}LinkText`]: 'View →' }));

  const others = SERVICES.filter(o => o.slug !== s.slug);

  return <main>
    <Header eyebrow={s.label} title={s.title} text={s.intro} button={s.button} />
    <BizBlock type="BizServicesBlock" p={inc} />
    <div className="biz"><div className="biz-paper"><BizBlock type="BizResourcesBlock" p={work} /></div></div>
    <BizBlock type="BizStepsBlock" p={STEPS} />
    <div className="biz"><section className="biz-section"><div className="biz-wrap">
      <div className="biz-intro"><div className="biz-eyebrow">More services</div></div>
      <div className="biz-svc-more">
        {others.map(o => <Link key={o.slug} to={serviceUrl(o)}>{o.title} →</Link>)}
        <Link to="/services">All services →</Link>
      </div>
    </div></section></div>
    <BizBlock type="BizCtaBlock" p={CTA} />
  </main>;
}
