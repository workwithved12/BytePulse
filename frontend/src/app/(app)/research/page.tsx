"use client";

import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Paper {
  id: string;
  title: string;
  author?: string;
  summary?: string;
  canonical_url: string;
  published_at?: string;
}

export default function ResearchPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["research-papers"],
    queryFn: () => apiFetch<{ items: Paper[] }>("/research?page_size=20"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Research Radar</h1>
        <p className="mt-1 text-sm text-bp-muted">
          Latest arXiv papers across AI, Machine Learning, NLP, and Robotics.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
          ))}
        </div>
      ) : !data?.items?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          No research papers indexed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {data.items.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-semibold">{p.title}</h2>
                <a
                  href={p.canonical_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-bp-blue hover:underline"
                >
                  arXiv <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              {p.author && <p className="mt-1 text-xs text-bp-muted">{p.author}</p>}
              {p.summary && <p className="mt-2 text-sm text-bp-muted">{p.summary}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
