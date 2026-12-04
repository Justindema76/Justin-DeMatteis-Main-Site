'use client';

import { useQuote } from './QuoteProvider';

// "Buy one from us": adds the item to the quote marked as a purchase, so the owner sells it directly.
export default function BuyButton({ slug, name }) {
  const quote = useQuote();
  const buy = () => {
    quote.add({ kind: 'item', slug, opts: {}, period: 0, qty: 1, start: '', notes: '', buy: true });
    quote.toast(`Added ${name} to your quote as a purchase `, { href: '/quote', label: 'View quote' });
  };
  return <button type="button" className="buy-link" onClick={buy}>Ask to buy →</button>;
}
