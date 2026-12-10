// next.config.js
/** @type {import('next').NextConfig} */
const redirects = require("./redirects");

/* -------------------- GLOBAL SECURITY HEADERS -------------------- */

const globalCsp = [
  {
    source: "/(.*)",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      { key: "X-XSS-Protection", value: "1; mode=block" },
    ],
  },
];

const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: __dirname,
  htmlLimitedBots: /.*/,

  images: {
    unoptimized: true,
    domains: ["d3l7d9gtq0bnch.cloudfront.net"],
  },

  async redirects() {
    return redirects;
  },

  async headers() {
    return [...globalCsp];
  },

  poweredByHeader: false,
};

module.exports = nextConfig;
