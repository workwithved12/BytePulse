import Link from "next/link";
import { BytePulseLogo } from "@/components/brand/BytePulseLogo";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12 dark:bg-bp-bg">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="mb-8 inline-block">
          <BytePulseLogo />
        </Link>
        <h1 className="text-3xl font-bold">About BYTEPULSE</h1>
        <p className="mt-4 leading-relaxed text-slate-600 dark:text-bp-muted">
          BYTEPULSE is a global technology intelligence platform built to keep developers,
          researchers, students, and technical founders informed about verified developments
          across AI models, programming languages, open-source repositories, and scientific
          research.
        </p>
      </div>
    </div>
  );
}
