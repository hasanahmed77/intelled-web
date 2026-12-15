/** @type {import('next').NextConfig} */
// Allow the configured Supabase origin too (e.g. http://127.0.0.1:54321 for local dev and e2e tests).
const supabaseOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin;
  } catch {
    return "";
  }
})();
const isLocalSupabase = /^http:\/\/(127\.0\.0\.1|localhost)(:|$)/.test(supabaseOrigin);

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://challenges.cloudflare.com https://static.cloudflareinsights.com",
  `connect-src 'self' https://*.supabase.co ${supabaseOrigin} https://cdn.jsdelivr.net https://challenges.cloudflare.com https://cloudflareinsights.com`,
  "frame-src 'self' https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "form-action 'self'",
  isLocalSupabase ? "" : "upgrade-insecure-requests",
]
  .filter(Boolean)
  .join("; ");

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // E2E tests load the dev server from 127.0.0.1.
  allowedDevOrigins: ["127.0.0.1"],
  async redirects() {
    // AI practice was retired; send old links to curated practice.
    return [
      { source: "/ai-practice", destination: "/practice", permanent: true },
      { source: "/ai-practice/:id", destination: "/practice/:id", permanent: true }
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(isLocalSupabase ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }])
        ]
      }
    ];
  }
};

module.exports = nextConfig;
