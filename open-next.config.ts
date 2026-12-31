import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No page cache is set up yet, so pages are rendered on each request.
export default defineCloudflareConfig();
