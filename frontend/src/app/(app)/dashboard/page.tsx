"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Bot, Cpu, GitBranch, Microscope, Newspaper } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Article {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary?: string;
  published_at?: string;
}

interface Release {
  id: string;
  name: string;
  provider: string;
  category: string;
  official_url: string;
}

interface Repo {
  id: string;
  full_name: string;
  description?: string;
  stars_count: number;
  language?: string;
  html_url: string;
}

export default function DashboardPage() {
  const articlesQuery = useQuery({
    queryKey: ["dashboard-articles"],
    queryFn: () => apiFetch<Article[]>("/articles/latest?limit=6"),
  });
  const modelsQuery = useQuery({
    queryKey: ["dashboard-models"],
    queryFn: () => apiFetch<{ items: Release[] }>("/models?page_size=4"),
  });
  const reposQuery = useQuery({
    queryKey: ["dashboard-repos"],
    queryFn: () => apiFetch<{ items: Repo[] }>("/github/trending?page_size=4"),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Technology Intelligence Overview</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-bp-muted">
            Live signals across AI models, developer ecosystems, GitHub, and research.
          </p>
        </div>
        <Link
          href="/assistant"
          className="inline-flex items-center gap-2 rounded-lg bg-bp-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          <Bot className="h-4 w-4" />
          Ask AI Assistant
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Latest Intelligence */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold">
              <Newspaper className="h-4 w-4 text-bp-blue" />
              Today&apos;s Technology Intelligence
            </h2>
            <Link href="/feed" className="text-xs font-medium text-bp-blue hover:underline">
              View all
            </Link>
          </div>

          {articlesQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-bp-secondary" />
              ))}
            </div>
          ) : articlesQuery.isError ? (
            <p className="text-sm text-red-400">
              Unable to load articles. Ensure the backend API is running.
            </p>
          ) : !articlesQuery.data?.length ? (
            <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-bp-border dark:text-bp-muted">
              No collected articles yet. Configure sources in the{" "}
              <Link href="/admin/sources" className="text-bp-blue underline">
                Admin Panel
              </Link>{" "}
              and trigger ingestion.
            </div>
          ) : (
            <div className="space-y-3">
              {articlesQuery.data.map((art) => (
                <Link
                  key={art.id}
                  href={`/news/${art.slug}`}
                  className="block rounded-lg border border-slate-200 p-4 transition hover:border-bp-blue/50 dark:border-bp-border dark:bg-bp-secondary/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-bp-blue/10 px-2 py-0.5 text-xs font-medium text-bp-blue">
                      {art.category}
                    </span>
                  </div>
                  <h3 className="mt-2 font-medium">{art.title}</h3>
                  {art.summary && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-bp-muted">
                      {art.summary}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* AI Models & GitHub */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <Cpu className="h-4 w-4 text-bp-violet" />
                Latest AI Models
              </h2>
              <Link href="/ai-models" className="text-xs font-medium text-bp-blue hover:underline">
                Explore
              </Link>
            </div>
            {modelsQuery.isLoading ? (
              <div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-bp-secondary" />
            ) : !modelsQuery.data?.items?.length ? (
              <p className="text-xs text-slate-500 dark:text-bp-muted">
                No AI models indexed yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {modelsQuery.data.items.map((m) => (
                  <a
                    key={m.id}
                    href={m.official_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-bp-violet/50 dark:border-bp-border"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{m.name}</p>
                      <p className="text-xs text-bp-muted">{m.provider}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-bp-muted" />
                  </a>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <GitBranch className="h-4 w-4 text-bp-emerald" />
                Trending Repositories
              </h2>
              <Link
                href="/github-trending"
                className="text-xs font-medium text-bp-blue hover:underline"
              >
                Explore
              </Link>
            </div>
            {reposQuery.isLoading ? (
              <div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-bp-secondary" />
            ) : !reposQuery.data?.items?.length ? (
              <p className="text-xs text-slate-500 dark:text-bp-muted">
                No trending repositories synced yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {reposQuery.data.items.map((r) => (
                  <a
                    key={r.id}
                    href={r.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-bp-emerald/50 dark:border-bp-border"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{r.full_name}</p>
                      <p className="text-xs text-bp-muted">
                        {r.language || "Unknown"} · ★ {r.stars_count.toLocaleString()}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-bp-muted" />
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
