"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bookmark,
  Bot,
  Code2,
  Cpu,
  GitBranch,
  LayoutDashboard,
  Layers,
  Microscope,
  Newspaper,
  Radar,
  Settings,
  Shield,
} from "lucide-react";
import { BytePulseLogo } from "@/components/brand/BytePulseLogo";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/feed", label: "Latest Feed", icon: Newspaper },
  { href: "/ai-models", label: "AI Models", icon: Cpu },
  { href: "/programming", label: "Programming", icon: Code2 },
  { href: "/frameworks", label: "Frameworks", icon: Layers },
  { href: "/github-trending", label: "GitHub Trending", icon: GitBranch },
  { href: "/research", label: "Research Radar", icon: Microscope },
  { href: "/tech-radar", label: "Tech Radar", icon: Radar },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin Panel", icon: Shield },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-white/25 bg-white/55 backdrop-blur-[20px] dark:border-white/10 dark:bg-[#0c1220]/45 lg:flex lg:flex-col">
      <div className="flex h-16 items-center border-b border-white/25 px-5 dark:border-white/10">
        <Link href="/dashboard">
          <BytePulseLogo />
        </Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-bp-blue/15 text-bp-blue"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-bp-muted dark:hover:bg-bp-card dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
