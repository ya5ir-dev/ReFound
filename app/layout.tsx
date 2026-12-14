import type { Metadata } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Startup Graveyard — learn why startups failed",
  description: "A searchable library of failed startups, why they died, and the opportunities they left behind.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900 font-sans">
        <header className="border-b border-stone-200 bg-white">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="text-lg font-bold">
              🪦 Startup Graveyard
            </Link>
            <Link href="/ideas" className="text-sm text-stone-600 hover:text-stone-900">
              Ideas
            </Link>
            <Link href="/patterns" className="text-sm text-stone-600 hover:text-stone-900">
              Failure patterns
            </Link>
            <Link href="/submit" className="ml-auto rounded-md bg-stone-900 px-3 py-1.5 text-sm text-white hover:bg-stone-700">
              Submit a startup
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">
          Summaries are based on public reporting; each entry links its sources. Spot an error? Submit a correction.
        </footer>
      </body>
    </html>
  );
}
