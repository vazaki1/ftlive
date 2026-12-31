import type { MetadataRoute } from "next";
import { SITE, t } from "@/lib/strings";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE, short_name: SITE, description: t.tagline, id: "/", start_url: "/", scope: "/",
    display: "standalone", background_color: "#0a0f0c", theme_color: "#0a0f0c", categories: ["sports"],
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
