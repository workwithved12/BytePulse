"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

const TOPICS = [
  "ai",
  "machine-learning",
  "data-science",
  "python",
  "javascript",
  "web-development",
  "mobile-development",
  "cloud",
  "devops",
  "cybersecurity",
  "open-source",
  "robotics",
  "research",
];

export default function InterestsPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch<{ interests: string[] }>("/auth/me"),
  });

  useEffect(() => {
    if (data?.interests) setSelected(data.interests);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (interests: string[]) =>
      apiFetch("/users/preferences", {
        method: "PUT",
        body: JSON.stringify({ interests }),
      }),
    onSuccess: () => router.push("/dashboard"),
  });

  const toggle = (topic: string) => {
    setSelected((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Personalize Your Intelligence Feed</h1>
        <p className="mt-1 text-sm text-bp-muted">
          Select topics you want BytePulse to prioritize.
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {TOPICS.map((t) => {
          const active = selected.includes(t);
          return (
            <button
              key={t}
              onClick={() => toggle(t)}
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                active
                  ? "bg-bp-blue text-white"
                  : "border border-slate-200 bg-white dark:border-bp-border dark:bg-bp-card"
              }`}
            >
              {t.replace("-", " ")}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => saveMutation.mutate(selected)}
        disabled={saveMutation.isPending}
        className="rounded-lg bg-bp-blue px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
      >
        {saveMutation.isPending ? "Saving..." : "Save Preferences"}
      </button>
    </div>
  );
}
