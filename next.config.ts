import type { NextConfig } from "next";

const production = process.env.NODE_ENV === "production";

// Politique de sécurité du contenu : le site ne charge que ses propres fichiers et Supabase.
// (Les liens wa.me et tel: sont de simples navigations, non concernées par la CSP.)
const csp = [
  "default-src 'self'",
  // Next.js injecte des scripts en ligne pour l'hydratation ; 'unsafe-eval' seulement en développement.
  // connect.facebook.net : Pixel Meta ; googletagmanager.com : Google Analytics / Ads (chargés seulement si un ID est réglé).
  `script-src 'self' 'unsafe-inline' https://connect.facebook.net https://www.googletagmanager.com${production ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://www.facebook.com https://*.google-analytics.com https://*.googletagmanager.com https://googleads.g.doubleclick.net https://www.google.com https://www.google.sn",
  "font-src 'self'",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.facebook.com https://connect.facebook.net https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://googleads.g.doubleclick.net https://www.google.com${production ? "" : " ws:"}`,
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(production ? ["upgrade-insecure-requests"] : []),
].join("; ");

const entetesSecurite = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(production ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
];

const nextConfig: NextConfig = {
  // Pas de pastille « N » de développement à l'écran.
  devIndicators: false,
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // Envoi des photos (5 Mo max chacune) depuis le back-office.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: entetesSecurite }];
  },
};

export default nextConfig;
