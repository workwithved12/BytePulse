"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Play, Plus } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Source {
  id: string;
  name: string;
  url: string;
  source_type: string;
  category: string;
  is_active: boolean;
  last_error?: string;
}

export default function AdminSourcesPage() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [sourceType, setSourceType] = useState("rss");
  const [category, setCategory] = useState("ai");

  const { data: sources, isLoading } = useQuery({
    queryKey: ["admin-sources"],
    queryFn: () => apiFetch<Source[]>("/admin/sources"),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch("/admin/sources", {
        method: "POST",
        body: JSON.stringify({ name, url, source_type: sourceType, category }),
      }),
    onSuccess: () => {
      setName("");
      setUrl("");
      qc.invalidateQueries({ queryKey: ["admin-sources"] });
    },
  });

  const ingestMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/admin/sources/${id}/ingest`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-sources"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Source Registry</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createMutation.mutate();
        }}
        className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card md:grid-cols-5"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Source Name"
          required
          className="rounded-lg border border-bp-border bg-transparent px-3 py-2 text-sm"
        />
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..."
          required
          className="rounded-lg border border-bp-border bg-transparent px-3 py-2 text-sm md:col-span-2"
        />
        <select
          value={sourceType}
          onChange={(e) => setSourceType(e.target.value)}
          className="rounded-lg border border-bp-border bg-bp-card px-3 py-2 text-sm"
        >
          <option value="rss">RSS</option>
          <option value="arxiv">arXiv</option>
          <option value="blog">Blog</option>
        </select>
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-bp-blue px-4 py-2 text-sm font-medium text-white"
        >
          <Plus className="h-4 w-4" /> Add Source
        </button>
      </form>

      {isLoading ? (
        <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : (
        <div className="space-y-3">
          {sources?.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-bp-border dark:bg-bp-card"
            >
              <div>
                <p className="font-semibold">{s.name}</p>
                <p className="text-xs text-bp-muted">
                  {s.source_type} · {s.category} · {s.url}
                </p>
                {s.last_error && <p className="mt-1 text-xs text-red-400">{s.last_error}</p>}
              </div>
              <button
                onClick={() => ingestMutation.mutate(s.id)}
                disabled={ingestMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-bp-border px-3 py-1.5 text-xs font-medium hover:bg-bp-secondary"
              >
                <Play className="h-3.5 w-3.5" /> Run Ingestion
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
