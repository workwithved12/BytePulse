"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface Repo {
  id: string;
  full_name: string;
  language?: string;
  trend_score: number;
  stars_count: number;
}

export default function TechRadarPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["tech-radar-repos"],
    queryFn: () => apiFetch<{ items: Repo[] }>("/github/trending?page_size=12"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tech Radar &amp; Trend Intelligence</h1>
        <p className="mt-1 text-sm text-bp-muted">
          Emerging technologies ranked by measurable GitHub star velocity and release activity.
        </p>
      </div>

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : isError ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-500">
          {error instanceof Error ? error.message : "Unable to load Tech Radar data. Ensure the backend API is running."}
        </div>
      ) : !data?.items?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          No trend signals collected yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {data.items.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card"
            >
              <span className="rounded bg-bp-emerald/15 px-2 py-0.5 font-mono text-xs text-bp-emerald">
                Velocity {r.trend_score}
              </span>
              <h2 className="mt-2 font-semibold">{r.full_name}</h2>
              <p className="mt-1 text-xs text-bp-muted">
                {r.language || "Multi-language"} · {r.stars_count.toLocaleString()} stars
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
