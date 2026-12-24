"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Bookmark, ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ArticleDetail {
  id: string;
  title: string;
  slug: string;
  canonical_url: string;
  category: string;
  author?: string;
  summary?: string;
  raw_content?: string;
  published_at?: string;
}

export default function ArticleDetailPage() {
  const params = useParams<{ slug: string }>();

  const { data: article, isLoading, isError, error } = useQuery({
    queryKey: ["article", params.slug],
    queryFn: () => apiFetch<ArticleDetail>(`/articles/${params.slug}`),
  });

  const bookmarkMutation = useMutation({
    mutationFn: (art: ArticleDetail) =>
      apiFetch("/bookmarks", {
        method: "POST",
        body: JSON.stringify({
          item_type: "article",
          item_id: art.id,
          title: art.title,
          url: art.canonical_url,
        }),
      }),
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />;
  }
  if (isError) {
    return (
      <p className="text-sm text-red-400">
        {error instanceof Error ? error.message : "Unable to load article. Ensure the backend API is running."}
      </p>
    );
  }
  if (!article) {
    return <p className="text-sm text-red-400">Article not found.</p>;
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-8 dark:border-bp-border dark:bg-bp-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded bg-bp-blue/10 px-2.5 py-1 text-xs font-medium text-bp-blue">
          {article.category}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => bookmarkMutation.mutate(article)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-bp-border dark:hover:bg-bp-secondary"
          >
            <Bookmark className="h-3.5 w-3.5" />
            {bookmarkMutation.isSuccess ? "Saved" : "Bookmark"}
          </button>
          <a
            href={article.canonical_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-bp-blue px-3 py-1.5 text-xs font-medium text-white"
          >
            Original Source
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <h1 className="text-2xl font-bold leading-snug">{article.title}</h1>
      {article.author && <p className="text-xs text-bp-muted">By {article.author}</p>}

      {article.summary && (
        <div className="rounded-lg border border-bp-blue/20 bg-bp-blue/5 p-4 text-sm leading-relaxed">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-bp-blue">
            Summary
          </p>
          {article.summary}
        </div>
      )}

      {article.raw_content && (
        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-bp-muted">
          {article.raw_content}
        </div>
      )}
    </article>
  );
}
