import { pageMeta } from '@/lib/seo';
import { PrintPage } from '@/components/Prints';

export const metadata = pageMeta({ title: 'Art Print', description: 'Pop art print by Justin DeMatteis.', path: '/print', noindex: true });

export default function Page() {
  return <main id="main" data-active="prints"><PrintPage/></main>;
}
