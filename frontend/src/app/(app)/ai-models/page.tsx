"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface AIModel {
  id: string;
  name: string;
  provider: string;
  category: string;
  summary?: string;
  official_url: string;
  release_date?: string;
  specs: Record<string, unknown>;
}

const PROVIDERS = ["", "OpenAI", "Anthropic", "Google", "Meta", "DeepSeek", "Mistral", "HuggingFace"];

export default function AIModelsPage() {
  const [provider, setProvider] = useState("");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["ai-models", provider],
    queryFn: () =>
      apiFetch<{ items: AIModel[]; total: number }>(
        `/models?page_size=24${provider ? `&provider=${encodeURIComponent(provider)}` : ""}`
      ),
  });

  const availableProviders = Array.from(
    new Set([
      ...PROVIDERS.filter(Boolean),
      ...(data?.items?.map((m) => m.provider).filter(Boolean) ?? []),
    ])
  ).sort((a, b) => a.localeCompare(b));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">AI Model Tracker</h1>
          <p className="mt-1 text-sm text-bp-muted">
            Verified AI model releases, providers, and documented capabilities.
          </p>
        </div>
        <select
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-bp-border dark:bg-bp-card"
        >
          <option value="">All Providers</option>
          {availableProviders.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-500">
          Unable to load AI models. Ensure the backend API is running.
        </div>
      ) : !data?.items?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          No AI models indexed yet for this filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-bp-border dark:bg-bp-card"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-bp-violet/15 px-2 py-0.5 text-xs font-medium text-bp-violet">
                    {m.provider}
                  </span>
                  <span className="text-xs text-bp-muted">{m.category}</span>
                </div>
                <h2 className="mt-3 font-semibold">{m.name}</h2>
                {m.release_date && (
                  <p className="mt-1 text-xs text-bp-muted">
                    Released: {new Date(m.release_date).toLocaleDateString()}
                  </p>
                )}
                {m.summary && <p className="mt-1.5 text-xs text-bp-muted">{m.summary}</p>}
              </div>
              <a
                href={m.official_url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-bp-blue hover:underline"
              >
                Official Announcement <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
