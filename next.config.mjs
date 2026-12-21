/**
 * Static export: every route is rendered to HTML at build time, so the copy is
 * in the first response instead of behind a JS bundle. This replaces the
 * hand-rolled scripts/build.mjs pipeline the Vite version used.
 *
 * Routes are emitted as `about.html` rather than `about/index.html`, so the
 * canonical URLs match the entries in sitemap.xml without a trailing slash.
 * Vercel serves `/about` from `about.html` directly, and `404.html` is emitted
 * too, so an unknown path gets a real 404 status rather than the homepage at
 * 200.
 *
 * Redirects are not configured here: `redirects()` is unsupported with
 * `output: 'export'`. They live in vercel.json, which Vercel applies before
 * serving the static files.
 */
const nextConfig = {
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
  // Inline the stylesheet into each prerendered page. The site has one ~50 KB
  // (about 11 KB brotli) CSS file, and as an external <link> it is the only
  // render-blocking request on the critical path - PageSpeed mobile measured
  // it at 108 ms. Inlining removes that round trip; HTML grows by the
  // compressed size of the CSS but paints without waiting for a second
  // request. style-src already allows 'unsafe-inline' in vercel.json.
  experimental: {
    inlineCss: true,
  },
}

export default nextConfig
