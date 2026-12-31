import { t } from "@/lib/strings";
export default function Offline() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-black">You&apos;re offline</h1>
      <p className="mt-2 text-muted">{t.offline}</p>
      <a href="/" className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-accent px-5 font-bold text-black">{t.retry}</a>
    </div>
  );
}
