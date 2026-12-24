"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface IngestionRun {
  id: string;
  source_id: string;
  status: string;
  items_fetched: number;
  items_created: number;
  items_skipped: number;
  error_message?: string;
  started_at: string;
}

export default function AdminIngestionPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-ingestion-runs"],
    queryFn: () => apiFetch<IngestionRun[]>("/admin/ingestion-runs"),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ingestion History</h1>
      {isLoading ? (
        <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : !data?.length ? (
        <p className="text-sm text-bp-muted">No ingestion runs recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {data.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-bp-border dark:bg-bp-card"
            >
              <div>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium ${
                    r.status === "success"
                      ? "bg-bp-emerald/15 text-bp-emerald"
                      : "bg-red-500/15 text-red-400"
                  }`}
                >
                  {r.status}
                </span>
                <span className="ml-3 text-xs text-bp-muted">
                  Fetched: {r.items_fetched} · Created: {r.items_created} · Skipped: {r.items_skipped}
                </span>
                {r.error_message && <p className="mt-1 text-xs text-red-400">{r.error_message}</p>}
              </div>
              <span className="text-xs text-bp-muted">
                {new Date(r.started_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
