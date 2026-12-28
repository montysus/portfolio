import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La entrada y las fichas se leen del disco al compilar.
  turbopack: { root: __dirname },
  poweredByHeader: false,
  images: { formats: ["image/webp"], qualities: [70, 75], minimumCacheTTL: 2678400 },
  // El inglés vive en la raíz: por dentro es /en, pero esa dirección no se enseña.
  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      { source: "/:path((?!(?:en|es|no)(?:/|$)|_next/|p/|brand/).*)", destination: "/en/:path" },
    ];
  },
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      { source: "/lifevest", destination: "/work/lifevest", permanent: true },
      { source: "/anvil", destination: "/work/anvil", permanent: true },
      { source: "/anvil3", destination: "/work/anvil", permanent: true },
      { source: "/portfolio", destination: "/work", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/p/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
