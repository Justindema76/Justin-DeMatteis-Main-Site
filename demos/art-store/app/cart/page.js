import { CartPage } from '@/components/Shop';
import { PRODUCTS } from '@/lib/store';

export const metadata = { title: 'Your cart' };

export default function Cart() {
  return <CartPage products={PRODUCTS}/>;
}
