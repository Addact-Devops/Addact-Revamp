import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://maps.googleapis.com https://www.googletagmanager.com https://www.google-analytics.com https://www.google.com https://www.gstatic.com https://googleads.g.doubleclick.net https://www.googleadservices.com https://scripts.clarity.ms https://www.clarity.ms https://va.vercel-scripts.com https://widget-v4.tidiochat.com https://code.tidio.co https://challenges.cloudflare.com`,
    "style-src 'self' 'unsafe-inline' https://widget-v4.tidiochat.com https://fonts.googleapis.com",
    "style-src-elem 'self' 'unsafe-inline' https://widget-v4.tidiochat.com https://fonts.googleapis.com",
    "style-src-attr 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' https://fonts.gstatic.com https://code.tidio.co",
    "connect-src 'self' https://cms.addact.net https://ad.doubleclick.net https://www.google.com https://api.tidio.co https://widget-v4.tidiochat.com https://code.tidio.co wss://socket.tidio.co https://www.gstatic.com https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://stats.g.doubleclick.net https://googleads.doubleclick.net https://www.googleadservices.com https://va.vercel-scripts.com https://www.googletagmanager.com https://challenges.cloudflare.com https://*.clarity.ms wss://*.tawk.to",
    "media-src 'self' https://cms.addact.net https://d3l7d9gtq0bnch.cloudfront.net https://widget-v4.tidiochat.com https://code.tidio.co",
    "frame-src 'self' https://www.google.com https://www.gstatic.com https://www.googletagmanager.com https://widget-v4.tidiochat.com https://challenges.cloudflare.com https://www.youtube.com https://www.youtube-nocookie.com",
    "child-src https://widget-v4.tidiochat.com https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
