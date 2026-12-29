import type { NextConfig } from "next";

const acceptLanguage = (value: string) => [
  { type: "header" as const, key: "accept-language", value },
];

const nextConfig: NextConfig = {
  // Tests build against a stand-in database and must not replace the real build.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  // The language lives in the address. The bare domain only picks one.
  async redirects() {
    return [
      // The staff token stands after "#" now. A link of the old kind is not accepted, and
      // its token does not stay in the address: the page answers "Link ei kehti".
      { source: "/staff/:slug/:old+", destination: "/staff/:slug", permanent: false },
      { source: "/", has: acceptLanguage("et.*"), destination: "/et", permanent: false },
      { source: "/", has: acceptLanguage("ru.*"), destination: "/ru", permanent: false },
      { source: "/", has: acceptLanguage(".+"), destination: "/en", permanent: false },
      { source: "/", destination: "/et", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Prototype: closed to search engines until a doctor has reviewed it.
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "strict-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
