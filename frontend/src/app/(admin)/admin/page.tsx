"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface SystemHealth {
  status: string;
  database: string;
  ai_configured: boolean;
  total_articles: number;
  active_sources: number;
  failed_runs_24h: number;
  total_users: number;
}

export default function AdminDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-health"],
    queryFn: () => apiFetch<SystemHealth>("/admin/health"),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Administrator Dashboard</h1>
        <div className="flex gap-2 text-xs">
          <Link href="/admin/sources" className="rounded-lg bg-bp-blue px-3 py-2 font-medium text-white">
            Manage Sources
          </Link>
          <Link href="/admin/ingestion" className="rounded-lg border border-bp-border px-3 py-2 font-medium">
            Ingestion Runs
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : isError ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          Administrator privileges required to view system metrics.
        </div>
      ) : data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Articles", value: data.total_articles },
            { label: "Active Sources", value: data.active_sources },
            { label: "Failed Runs (24h)", value: data.failed_runs_24h },
            { label: "Total Users", value: data.total_users },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card"
            >
              <p className="text-xs text-bp-muted">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
