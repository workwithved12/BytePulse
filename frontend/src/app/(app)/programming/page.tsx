"use client";

import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Release {
  id: string;
  name: string;
  provider: string;
  version?: string;
  summary?: string;
  official_url: string;
}

export default function ProgrammingPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["programming-releases"],
    queryFn: () => apiFetch<{ items: Release[] }>("/releases?release_type=language&page_size=24"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Programming Language Releases</h1>
        <p className="mt-1 text-sm text-bp-muted">
          Verified version updates for Python, Rust, TypeScript, Go, Java, and more.
        </p>
      </div>

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : !data?.items?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          No language releases indexed yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">
                  {r.name} {r.version ? `v${r.version}` : ""}
                </h2>
                <a
                  href={r.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-bp-blue hover:underline"
                >
                  Release Notes <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              {r.summary && <p className="mt-2 text-sm text-bp-muted">{r.summary}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
