import Link from "next/link";
import { BytePulseLogo } from "@/components/brand/BytePulseLogo";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12 dark:bg-bp-bg">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="mb-8 inline-block">
          <BytePulseLogo />
        </Link>
        <h1 className="text-3xl font-bold">Terms of Service</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-bp-muted">
          BYTEPULSE aggregates publicly available technology intelligence from permitted APIs and
          feeds. All original content remains the property of its respective publishers.
        </p>
      </div>
    </div>
  );
}
