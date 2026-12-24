"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface NotificationItem {
  id: string;
  notification_type: string;
  title: string;
  message: string;
  is_read: boolean;
}

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiFetch<NotificationItem[]>("/notifications"),
  });

  const markRead = useMutation({
    mutationFn: (id: string) => apiFetch(`/notifications/${id}/read`, { method: "PATCH" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Notifications</h1>
      {isLoading ? (
        <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : !data?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-bp-muted dark:border-bp-border">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((n) => (
            <div
              key={n.id}
              className={`flex items-center justify-between rounded-xl border p-4 ${
                n.is_read
                  ? "border-slate-200 bg-white dark:border-bp-border dark:bg-bp-card/50"
                  : "border-bp-blue/40 bg-bp-blue/5"
              }`}
            >
              <div>
                <p className="font-medium">{n.title}</p>
                <p className="mt-1 text-sm text-bp-muted">{n.message}</p>
              </div>
              {!n.is_read && (
                <button
                  onClick={() => markRead.mutate(n.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-bp-border px-3 py-1.5 text-xs font-medium hover:bg-bp-card"
                >
                  <Check className="h-3.5 w-3.5" /> Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
