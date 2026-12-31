import hosts from "./lib/hosts.json" with { type: "json" };

const https = (list) => list.map((h) => ` https://${h}`).join("");
const video = https(hosts.hls);
const dev = process.env.NODE_ENV !== "production";
// Only these hosts can be shown in the player. Edit lib/hosts.json.
// 'unsafe-inline' is needed for Next.js bootstrap scripts on cached (ISR) pages.
// Adding an ad network later means adding its hosts here.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  `connect-src 'self'${video}${dev ? " ws:" : ""}`,
  `media-src 'self' blob:${video}`,
  "worker-src 'self' blob:",
  `frame-src 'self'${https(hosts.embed)}`,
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
