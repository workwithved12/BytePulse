"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, LogOut, Moon, Search, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/Providers";
import { setAuthToken } from "@/lib/api";

export function TopNav() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/feed?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    router.push("/login");
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/25 bg-white/55 px-6 backdrop-blur-[20px] dark:border-white/10 dark:bg-[#0c1220]/45">
      <form onSubmit={handleSearch} className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bp-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search AI models, releases, papers, repos..."
          className="w-full rounded-xl border border-white/25 bg-white/50 py-1.5 pl-9 pr-4 text-sm outline-none backdrop-blur-[20px] focus:border-bp-blue dark:border-white/15 dark:bg-[#0f172a]/45"
        />
      </form>

      <div className="ml-4 flex items-center gap-3">
        <Link
          href="/notifications"
          aria-label="Notifications"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-bp-border dark:text-bp-muted dark:hover:bg-bp-card"
        >
          <Bell className="h-4 w-4" />
        </Link>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-bp-border dark:text-bp-muted dark:hover:bg-bp-card"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          onClick={handleLogout}
          aria-label="Log out"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-bp-border dark:text-bp-muted dark:hover:bg-bp-card"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </header>
  );
}
