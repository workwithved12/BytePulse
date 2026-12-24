"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface UserProfile {
  email: string;
  full_name: string;
  role: string;
  interests: string[];
}

export default function SettingsPage() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch<UserProfile>("/auth/me"),
  });

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Account Settings</h1>
      {isLoading ? (
        <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-bp-card" />
      ) : user ? (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-bp-border dark:bg-bp-card">
          <div>
            <p className="text-xs text-bp-muted">Full Name</p>
            <p className="font-medium">{user.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-bp-muted">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-xs text-bp-muted">Selected Interests</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {user.interests?.length ? (
                user.interests.map((i) => (
                  <span
                    key={i}
                    className="rounded-full bg-bp-blue/10 px-3 py-1 text-xs font-medium text-bp-blue"
                  >
                    {i}
                  </span>
                ))
              ) : (
                <span className="text-xs text-bp-muted">None selected</span>
              )}
            </div>
          </div>
          <Link
            href="/settings/interests"
            className="inline-block rounded-lg bg-bp-blue px-4 py-2 text-sm font-medium text-white"
          >
            Manage Interests
          </Link>
        </div>
      ) : (
        <p className="text-sm text-bp-muted">Please sign in to view settings.</p>
      )}
    </div>
  );
}
