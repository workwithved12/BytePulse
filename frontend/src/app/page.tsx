import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Code2,
  Cpu,
  GitBranch,
  Layers,
  Microscope,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BytePulseLogo } from "@/components/brand/BytePulseLogo";

const FEATURES = [
  {
    icon: Cpu,
    title: "AI Model Tracker",
    desc: "Monitor verified releases from OpenAI, Anthropic, Google, Meta, DeepSeek, Mistral, and Hugging Face.",
  },
  {
    icon: Code2,
    title: "Programming & Frameworks",
    desc: "Track language versions, framework release notes, breaking changes, and security advisories.",
  },
  {
    icon: GitBranch,
    title: "GitHub Discovery",
    desc: "Surface fast-growing open-source repositories with documented star velocity and topic filtering.",
  },
  {
    icon: Microscope,
    title: "Research Radar",
    desc: "Follow arXiv papers across AI, ML, robotics, quantum computing, and cybersecurity with grounded summaries.",
  },
  {
    icon: Bot,
    title: "AI Research Assistant",
    desc: "Ask questions over indexed BytePulse intelligence and receive answers with direct source citations.",
  },
  {
    icon: Radar,
    title: "Personalized Intelligence",
    desc: "Curate your feed around your stack—from Rust and FastAPI to PyTorch and cloud infrastructure.",
  },
];

const FAQS = [
  {
    q: "Where does BytePulse get its technology updates?",
    a: "BytePulse collects updates from permitted official RSS feeds, GitHub REST API, Hugging Face Hub API, arXiv API, and official developer blogs.",
  },
  {
    q: "Does the AI Assistant fabricate citations?",
    a: "No. Every assistant response uses Retrieval-Augmented Generation (RAG) over indexed BytePulse articles and links directly to canonical source URLs.",
  },
  {
    q: "Can I self-host or deploy BytePulse?",
    a: "Yes. BytePulse includes Docker Compose, Alembic migrations, Vercel config for Next.js, and production deployment documentation.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-bp-bg dark:text-white">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-bp-border dark:bg-bp-bg/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/">
            <BytePulseLogo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-slate-600 dark:text-bp-muted md:flex">
            <Link href="/about" className="hover:text-slate-900 dark:hover:text-white">
              About
            </Link>
            <Link href="/pricing" className="hover:text-slate-900 dark:hover:text-white">
              Pricing
            </Link>
            <Link href="/dashboard" className="hover:text-slate-900 dark:hover:text-white">
              Dashboard
            </Link>
            <Link href="/login" className="hover:text-slate-900 dark:hover:text-white">
              Log in
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-bp-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-bp-border bg-bp-secondary px-3 py-1 text-xs font-medium text-bp-blue">
                <Sparkles className="h-3.5 w-3.5" />
                Stay Ahead of Technology.
              </div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                The Technology World. One Intelligence Platform.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-bp-muted">
                Discover new AI models, developer tools, programming releases, research
                breakthroughs and emerging technologies before everyone else.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-bp-blue px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-600"
                >
                  Explore BytePulse
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/feed"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-medium transition hover:bg-slate-100 dark:border-bp-border dark:hover:bg-bp-card"
                >
                  Discover Latest Updates
                </Link>
              </div>
            </div>

            {/* Interactive-style Intelligence Preview Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-bp-border dark:bg-bp-card">
              <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-bp-border">
                <span className="text-xs font-medium uppercase tracking-wider text-bp-muted">
                  Live Intelligence Pipeline
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-bp-emerald">
                  <span className="h-2 w-2 rounded-full bg-bp-emerald" />
                  Active Connectors
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { label: "AI Models & Hugging Face", tag: "Verified Specs" },
                  { label: "GitHub Trending Velocity", tag: "Star Snapshots" },
                  { label: "arXiv Research Radar", tag: "cs.AI / cs.LG / cs.CL" },
                  { label: "Language & Framework Releases", tag: "Release Notes" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-bp-border dark:bg-bp-secondary"
                  >
                    <span className="text-sm font-medium">{row.label}</span>
                    <span className="rounded bg-bp-blue/10 px-2.5 py-0.5 font-mono text-xs text-bp-blue">
                      {row.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="border-t border-slate-200 bg-slate-100/60 py-20 dark:border-bp-border dark:bg-bp-secondary/50">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-12 max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Built for engineers, researchers, and technical founders
              </h2>
              <p className="mt-3 text-slate-600 dark:text-bp-muted">
                Every signal is collected from verified sources, deduplicated by canonical URL, and
                indexed for instant search and RAG-powered analysis.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 dark:border-bp-border dark:bg-bp-card"
                  >
                    <div className="mb-4 inline-flex rounded-lg bg-bp-blue/10 p-2.5 text-bp-blue">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-bp-muted">
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-6 py-20">
          <h2 className="mb-8 text-center text-2xl font-bold">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-bp-border dark:bg-bp-card"
              >
                <h3 className="font-semibold">{item.q}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-bp-muted">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-10 dark:border-bp-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 dark:text-bp-muted sm:flex-row">
          <BytePulseLogo />
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/pricing" className="hover:text-white">
              Pricing
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </div>
          <span>© {new Date().getFullYear()} BYTEPULSE. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
