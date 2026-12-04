# Rent & Rally: Shopify Studio demo store

A copy of the Rent & Rally website (iCloud `Justin-Apps/Rent-and-Rally/web`), built as static files and served at
`justindematteis.com/shopify-studio/rent-and-rally`. The original site and its admin are not changed.

- Catalogue: a snapshot of the live Rent & Rally catalogue (`lib/snapshot.json`, `npm run snapshot`). Shop (buy & keep) is always on.
- Quotes: demo only. Nothing is sent or saved.
- Art prints (`/prints`, `/print?p=…`): Justin's Shopify Studio Gallery art. Hidden until switched on in the admin
  (Shopify Studio → Gallery → Art prints), which also sets sizes, prices and which pieces are for sale.
  On localhost, add `?prints=preview` to see them while they're off.

Build into the main site (commit the result in `public/shopify-studio/rent-and-rally`):

```bash
npm install
npm run demo
```
