"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Bot, ExternalLink, Plus, Send, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Citation {
  title: string;
  url: string;
  source?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations: Citation[];
}

interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
}

const SUGGESTIONS = [
  "What happened in AI today?",
  "What are the latest programming language releases?",
  "Which GitHub repositories are trending?",
  "What are the most important technology developments this week?",
];

export default function AssistantPage() {
  const qc = useQueryClient();
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [input, setInput] = useState("");

  const statusQuery = useQuery({
    queryKey: ["assistant-status"],
    queryFn: () => apiFetch<{ ai_configured: boolean; message: string }>("/assistant/status"),
  });

  const aiUnavailable = statusQuery.data?.ai_configured === false;

  const threadsQuery = useQuery({
    queryKey: ["assistant-threads"],
    queryFn: () => apiFetch<ChatThread[]>("/assistant/threads"),
  });

  const activeThread = threadsQuery.data?.find((t) => t.id === activeThreadId) || null;

  const sendMutation = useMutation({
    mutationFn: (message: string) =>
      apiFetch<ChatThread>("/assistant/chat", {
        method: "POST",
        body: JSON.stringify({ thread_id: activeThreadId, message }),
      }),
    onSuccess: (thread) => {
      setActiveThreadId(thread.id);
      setInput("");
      qc.invalidateQueries({ queryKey: ["assistant-threads"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/assistant/threads/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setActiveThreadId(null);
      qc.invalidateQueries({ queryKey: ["assistant-threads"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMutation.isPending) return;
    sendMutation.mutate(input.trim());
  };

  return (
    <div className="grid h-[calc(100vh-8rem)] gap-6 lg:grid-cols-4">
      {/* Thread History */}
      <aside className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 dark:border-bp-border dark:bg-bp-card">
        <button
          onClick={() => setActiveThreadId(null)}
          className="mb-4 flex items-center justify-center gap-2 rounded-lg bg-bp-blue px-3 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> New Conversation
        </button>
        <div className="flex-1 space-y-1.5 overflow-y-auto">
          {threadsQuery.data?.map((t) => (
            <div
              key={t.id}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs ${
                activeThreadId === t.id
                  ? "bg-bp-blue/15 text-bp-blue"
                  : "hover:bg-slate-100 dark:hover:bg-bp-secondary"
              }`}
            >
              <button
                onClick={() => setActiveThreadId(t.id)}
                className="min-w-0 flex-1 truncate text-left font-medium"
              >
                {t.title}
              </button>
              <button
                onClick={() => deleteMutation.mutate(t.id)}
                aria-label="Delete conversation"
                className="ml-2 text-bp-muted hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Chat Area */}
      <section className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-bp-border dark:bg-bp-card lg:col-span-3">
        {aiUnavailable && (
          <div className="flex items-center gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{statusQuery.data?.message || "AI features temporarily unavailable — configure an API key to enable"}</span>
          </div>
        )}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {!activeThread ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-xl bg-bp-blue/10 p-3 text-bp-blue">
                <Bot className="h-7 w-7" />
              </div>
              <h1 className="text-xl font-bold">BytePulse AI Research Assistant</h1>
              <p className="mt-1 max-w-md text-sm text-bp-muted">
                Ask questions grounded in indexed BytePulse articles, releases, and papers.
              </p>
              <div className="mt-6 grid max-w-xl gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMutation.mutate(s)}
                    className="rounded-lg border border-slate-200 p-3 text-left text-xs hover:border-bp-blue dark:border-bp-border dark:hover:bg-bp-secondary"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeThread.messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl p-4 text-sm ${
                  m.role === "user"
                    ? "ml-auto max-w-2xl bg-bp-blue text-white"
                    : "border border-slate-200 bg-slate-50 dark:border-bp-border dark:bg-bp-secondary"
                }`}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                {m.citations?.length > 0 && (
                  <div className="mt-3 border-t border-slate-200 pt-2.5 dark:border-bp-border">
                    <p className="mb-1.5 text-xs font-semibold text-bp-muted">Sources:</p>
                    <div className="flex flex-wrap gap-2">
                      {m.citations.map((c, idx) => (
                        <a
                          key={idx}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded bg-bp-blue/10 px-2 py-1 text-xs text-bp-blue hover:underline"
                        >
                          [{idx + 1}] {c.title}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-slate-200 p-4 dark:border-bp-border"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask BytePulse AI..."
            className="flex-1 rounded-lg border border-slate-200 bg-transparent px-4 py-2 text-sm outline-none focus:border-bp-blue dark:border-bp-border"
          />
          <button
            type="submit"
            disabled={sendMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-bp-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {sendMutation.isPending ? "Thinking..." : "Send"}
          </button>
        </form>
      </section>
    </div>
  );
}
