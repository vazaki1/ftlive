import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { hasReal } from "@/lib/catalogue/real";
import { apiOn } from "@/lib/mode";
import { TvRemote } from "@/components/Tv";
import { AutoRefresh } from "@/components/AutoRefresh";
import { TabBar } from "@/components/TabBar";
import { InstallPrompt, OfflineBanner, RegisterSW } from "@/components/Pwa";
import { SITE, SITE_URL, t } from "@/lib/strings";

export const generateMetadata = (): Metadata => ({
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE}: ${t.tagline}`, template: `%s | ${SITE}` },
  description: "Watch and follow live sport.",
  // Keep made-up fixtures out of search results.
  robots: hasReal || apiOn() ? undefined : { index: false, follow: false },
  appleWebApp: { capable: true, title: SITE, statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/192.png", apple: "/icons/apple.png" },
  other: { "apple-mobile-web-app-capable": "yes" },
});
export const viewport: Viewport = { themeColor: "#0a0f0c", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen pb-[calc(4rem+env(safe-area-inset-bottom))]">
        <OfflineBanner />
        {!hasReal && <p className="border-b border-line bg-card px-4 py-1 text-center text-xs text-muted">{apiOn() ? t.dataNote : t.demoNote}</p>}
        <header className="border-b border-line pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex max-w-3xl 2xl:max-w-6xl items-center justify-between px-4">
            <Link href="/" className="flex min-h-14 items-center text-2xl font-black italic tracking-tight">
              FT<span className="text-accent">Live</span>
            </Link>
            <nav className="flex text-sm font-semibold">
              <Link href="/scores" className="flex min-h-[44px] items-center px-3 text-accent">Scores</Link>
              <Link href="/search" className="flex min-h-[44px] items-center px-3">Search</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-3xl 2xl:max-w-6xl px-4 py-4">{children}</main>
        <InstallPrompt />
        <RegisterSW />
        <TvRemote />
        <AutoRefresh />
        <TabBar />
      </body>
    </html>
  );
}
