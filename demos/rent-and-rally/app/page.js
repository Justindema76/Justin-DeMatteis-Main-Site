import Link from 'next/link';
import HeroSlider from '@/components/HeroSlider';
import { getBuilderPage, getCatalogue, productMap, settingsWithDefaults } from '@/lib/catalogue';
import { builderMeta } from '@/lib/seo';
import { DEFAULT_PAGES, RRPage } from '@/components/rrBlocks';

// Built in Admin › Website › Pages › Home. Until it's published there, the built-in layout shows.
export async function generateMetadata() {
  const [page, { settings }] = await Promise.all([getBuilderPage('home'), getCatalogue()]);
  const s = settingsWithDefaults(settings);
  const meta = builderMeta(page, { title: s.seo_title, description: s.seo_description, path: '/', image: s.seo_image || '/img/gorilla-1.jpg' });
  return { ...meta, title: { absolute: meta.title } };
}

export default async function HomePage() {
  const [page, catalogue] = await Promise.all([getBuilderPage('home'), getCatalogue()]);
  const ctx = { Link, Slider: HeroSlider, categories: catalogue.categories, packages: catalogue.packages, products: productMap(catalogue) };
  return <main id="main"><RRPage data={page || DEFAULT_PAGES.home} ctx={ctx}/></main>;
}
