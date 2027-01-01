const dev = process.env.NODE_ENV !== "production";

// Hosts the player may frame or fetch. Keep in step with lib/hosts.json.
const hosts = [
  "https://www.youtube-nocookie.com",
  "https://www.youtube.com",
  "https://embedse.com",
  "https://*.embedse.com",
  "https://*.streamfree.top",
  "https://*.sportsbite.org",
];

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' blob:${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""} ${hosts.join(" ")}`,
  `media-src 'self' ${hosts.join(" ")}`,
  `frame-src 'self' ${hosts.join(" ")}`,
  "worker-src 'self' blob:",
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
