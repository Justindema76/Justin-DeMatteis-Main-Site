#!/bin/sh
# Builds the Rent & Rally demo into the main site: public/shopify-studio/rent-and-rally.
# npm run demo            (add SNAPSHOT=1 to re-read the live catalogue first)
set -e
cd "$(dirname "$0")/.."
cp ../../src/features/shopify-studio/home/galleryArt.js lib/galleryArt.js
[ "$SNAPSHOT" = "1" ] && node scripts/snapshot.mjs
rm -rf out .next
npx next build
rm -rf ../../public/shopify-studio/rent-and-rally
mkdir -p ../../public/shopify-studio/rent-and-rally
cp -R out/. ../../public/shopify-studio/rent-and-rally/
echo "Built into public/shopify-studio/rent-and-rally"
