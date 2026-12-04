#!/bin/sh
# Builds the art store demo into the main site: public/shopify-studio/art-store.
# Refreshes the art from the website's built-in gallery first.
set -e
cd "$(dirname "$0")/.."
cp ../../src/features/shopify-studio/home/galleryArt.js lib/galleryArt.js
npx next build
rm -rf ../../public/shopify-studio/art-store
mkdir -p ../../public/shopify-studio/art-store
cp -R out/. ../../public/shopify-studio/art-store/
echo "Built into public/shopify-studio/art-store"
