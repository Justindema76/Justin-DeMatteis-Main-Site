/** @type {import('next').NextConfig} */
// Shopify Studio demo art store: static files built into public/shopify-studio/art-store.
const nextConfig = {
  output: 'export',
  basePath: '/shopify-studio/art-store',
  trailingSlash: false,
  images: { unoptimized: true },
  outputFileTracingRoot: import.meta.dirname,
  reactStrictMode: true,
  poweredByHeader: false,
};
export default nextConfig;
