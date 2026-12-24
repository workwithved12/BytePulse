"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, GitFork, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Repo {
  id: string;
  full_name: string;
  description?: string;
  html_url: string;
  language?: string;
  stars_count: number;
  forks_count: number;
  trend_score: number;
}

const LANGUAGES = ["", "Python", "TypeScript", "Rust", "Go", "JavaScript", "C++"];

export default function GitHubTrendingPage() {
  const [language, setLanguage] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["github-trending", language],
    queryFn: () =>
      apiFetch<{ items: Repo[] }>(
        `/github/trending?page_size=24${language ? `&language=${encodeURIComponent(language)}` : ""}`
      ),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">GitHub Trending Intelligence</h1>
          <p className="mt-1 text-sm text-bp-muted">
            Ranked by documented star velocity and fork engagement.
          </p>
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-bp-border dark:bg-bp-card"
        >
          {LANGUAGES.map((l) => (
            <option key={l || "all"} value={l}>
              {l || "All Languages"}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
          ))}
        </div>
      ) : !data?.items?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          No repositories synced yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card"
            >
              <div className="flex items-center justify-between">
                <a
                  href={r.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-bp-blue hover:underline"
                >
                  {r.full_name}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <span className="rounded bg-bp-emerald/15 px-2 py-0.5 font-mono text-xs text-bp-emerald">
                  Score {r.trend_score}
                </span>
              </div>
              {r.description && <p className="mt-2 text-sm text-bp-muted">{r.description}</p>}
              <div className="mt-4 flex items-center gap-4 text-xs text-bp-muted">
                <span>{r.language || "Unknown"}</span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5" /> {r.stars_count.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GitFork className="h-3.5 w-3.5" /> {r.forks_count.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
