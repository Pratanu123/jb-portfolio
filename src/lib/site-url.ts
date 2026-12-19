const FALLBACK_SITE_URL = "https://portfolio.inkandvoltage.com";

function normalize(value: string) {
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return withProtocol.replace(/\/+$/, "");
}

/**
 * Public origin of the site, used for absolute URLs in sitemap.xml and
 * robots.txt. SITE_URL wins; otherwise reuse AUTH_URL (already set on the
 * VPS), then Vercel's production host, then the known production domain.
 */
export function getSiteUrl() {
  const value =
    process.env.SITE_URL ||
    process.env.AUTH_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    FALLBACK_SITE_URL;
  return normalize(value.trim());
}
