import Link from 'next/link';
import HeroSlider from '@/components/HeroSlider';
import { getBuilderPage, getCatalogue, productMap } from '@/lib/catalogue';
import { breadcrumbLd, builderMeta, faqLd, JsonLd } from '@/lib/seo';
import { DEFAULT_PAGES, faqItems, RRPage } from '@/components/rrBlocks';

const fallbackMeta = DEFAULT_PAGES['how-it-works'].root.props;

export async function generateMetadata() {
  const page = await getBuilderPage('how-it-works');
  return builderMeta(page, { title: fallbackMeta.seoTitle, description: fallbackMeta.seoDescription, path: '/how-it-works', image: '/img/tent10-2.jpg' });
}

export default async function HowItWorksPage() {
  const [page, catalogue] = await Promise.all([getBuilderPage('how-it-works'), getCatalogue()]);
  const data = page || DEFAULT_PAGES['how-it-works'];
  const ctx = { Link, Slider: HeroSlider, categories: catalogue.categories, packages: catalogue.packages, products: productMap(catalogue) };
  const faqs = data.content.filter(b => b.type === 'RRFaqBlock').flatMap(b => faqItems(b.props || {}));
  return (
    <main id="main" data-active="how">
      <RRPage data={data} ctx={ctx}/>
      {faqs.length ? <JsonLd data={faqLd(faqs)}/> : null}
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'How Renting Works', path: '/how-it-works' }])}/>
    </main>
  );
}
