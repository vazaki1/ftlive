import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: { colors: { pitch: "#0a0f0c", card: "#131b16", line: "#26332b", accent: "#b7f34a", muted: "#a3b3a8" } } },
} satisfies Config;
