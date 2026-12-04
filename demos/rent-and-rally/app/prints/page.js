import { pageMeta } from '@/lib/seo';
import { PrintsPage } from '@/components/Prints';

export const metadata = pageMeta({ title: 'Art Prints', description: 'Pop art prints by Justin DeMatteis.', path: '/prints', noindex: true });

export default function Page() {
  return <main id="main" data-active="prints"><PrintsPage/></main>;
}
