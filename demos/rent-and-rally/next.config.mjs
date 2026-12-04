/** @type {import('next').NextConfig} */
// Shopify Studio demo: built as static files into the main site's public/shopify-studio/rent-and-rally.
const nextConfig = {
  output: 'export',
  basePath: '/shopify-studio/rent-and-rally',
  trailingSlash: false,
  images: { unoptimized: true },
  outputFileTracingRoot: import.meta.dirname,
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
