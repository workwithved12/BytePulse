import Link from "next/link";
import { BytePulseLogo } from "@/components/brand/BytePulseLogo";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12 dark:bg-bp-bg">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-8 inline-block">
          <BytePulseLogo />
        </Link>
        <h1 className="text-3xl font-bold">Simple, transparent pricing</h1>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-bp-border dark:bg-bp-card">
            <h2 className="text-xl font-semibold">Developer</h2>
            <p className="mt-1 text-3xl font-bold">Free</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-bp-muted">
              Full access to live feeds, AI model tracker, GitHub trending, and Research Radar.
            </p>
            <Link
              href="/signup"
              className="mt-6 inline-block rounded-lg bg-bp-blue px-4 py-2 text-sm font-medium text-white"
            >
              Get Started
            </Link>
          </div>
          <div className="rounded-xl border border-bp-blue/40 bg-white p-6 dark:bg-bp-card">
            <h2 className="text-xl font-semibold">Team &amp; Enterprise</h2>
            <p className="mt-1 text-3xl font-bold">Custom</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-bp-muted">
              Dedicated ingestion pipelines, custom source connectors, and private RAG deployments.
            </p>
            <Link
              href="/signup"
              className="mt-6 inline-block rounded-lg border border-bp-border px-4 py-2 text-sm font-medium"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
