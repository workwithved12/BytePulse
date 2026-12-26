import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/theme/Providers";
import { AmbientEffects } from "@/components/theme/AmbientEffects";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "BYTEPULSE — Stay Ahead of Technology",
  description:
    "Discover new AI models, developer tools, programming releases, research breakthroughs and emerging technologies before everyone else.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${mono.variable} font-sans antialiased`}>
        <Providers>
          <AmbientEffects />
          <div className="relative z-10">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
