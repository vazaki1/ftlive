const dev = process.env.NODE_ENV !== "production";
// Only these hosts can be shown in the player. Keep in step with lib/embed.ts.
// 'unsafe-inline' is needed for Next.js bootstrap scripts on cached (ISR) pages.
// Adding an ad network later means adding its hosts here.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com",
  "object-src 'none'",
  "base-uri 'self'",
].join("; ");

export default {
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "Referrer-Policy", value: "origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    }];
  },
};
