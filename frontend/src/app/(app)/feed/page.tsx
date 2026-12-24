"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface Article {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary?: string;
  published_at?: string;
}

const CATEGORIES = ["", "ai", "programming", "frameworks", "research", "cybersecurity", "cloud"];

export default function FeedPage() {
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["feed", category, page],
    queryFn: () =>
      apiFetch<{ items: Article[]; total: number }>(
        `/articles?page=${page}&page_size=12${category ? `&category=${category}` : ""}`
      ),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Latest Technology Feed</h1>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat || "all"}
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                category === cat
                  ? "bg-bp-blue text-white"
                  : "border border-slate-200 dark:border-bp-border dark:text-bp-muted"
              }`}
            >
              {cat || "All"}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-red-400">Failed to load feed.</p>
      ) : !data?.items?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          No articles found for this filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((art) => (
            <Link
              key={art.id}
              href={`/news/${art.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-bp-blue/50 dark:border-bp-border dark:bg-bp-card"
            >
              <span className="rounded bg-bp-blue/10 px-2 py-0.5 text-xs font-medium text-bp-blue">
                {art.category}
              </span>
              <h2 className="mt-2 font-semibold">{art.title}</h2>
              {art.summary && (
                <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-bp-muted">
                  {art.summary}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
