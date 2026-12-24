"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface BookmarkItem {
  id: string;
  item_type: string;
  title: string;
  url: string;
}

export default function BookmarksPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: () => apiFetch<BookmarkItem[]>("/bookmarks"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/bookmarks/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Saved Bookmarks</h1>
      {isLoading ? (
        <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : !data?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          You have no saved bookmarks yet.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-bp-border dark:bg-bp-card"
            >
              <div>
                <span className="rounded bg-bp-blue/10 px-2 py-0.5 text-xs text-bp-blue">
                  {b.item_type}
                </span>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-3 font-medium hover:underline"
                >
                  {b.title} <ExternalLink className="inline h-3.5 w-3.5" />
                </a>
              </div>
              <button
                onClick={() => deleteMutation.mutate(b.id)}
                className="text-bp-muted hover:text-red-400"
                aria-label="Remove bookmark"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
