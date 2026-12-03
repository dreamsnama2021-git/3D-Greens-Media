/** @type {import('next').NextConfig} */
// output: 'export' → `npm run build` writes a plain static site to `out/` (every page is pre-rendered),
// which Cloudflare Pages can host directly.
const nextConfig = { output: 'export', reactStrictMode: false, images: { unoptimized: true } };
export default nextConfig;
