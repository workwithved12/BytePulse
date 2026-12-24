import Link from "next/link";
import { BytePulseLogo } from "@/components/brand/BytePulseLogo";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12 dark:bg-bp-bg">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="mb-8 inline-block">
          <BytePulseLogo />
        </Link>
        <h1 className="text-3xl font-bold">Privacy Policy</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-bp-muted">
          BYTEPULSE stores only the account details, topic preferences, bookmarks, and chat history
          necessary to operate your workspace. We never sell user data or send external
          notifications without explicit consent.
        </p>
      </div>
    </div>
  );
}
