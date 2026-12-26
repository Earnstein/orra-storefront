import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Monitoring } from "@/components/monitoring";
import { Providers } from "@/components/providers";
import { openGraph } from "@/lib/seo";
import { site } from "@/lib/site";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  // Pages that set their own openGraph go through openGraph() in src/lib/seo.ts, which keeps these.
  openGraph: openGraph(),
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-background focus:px-4 focus:py-2"
          >
            Skip to content
          </a>
          {/* Each area brings its own header and <main id="main">: the storefront in (store)/layout.tsx, the admin in admin/layout.tsx. */}
          {children}
        </Providers>
        {/* Browser errors to Sentry through our own route; Vercel Web Analytics on Vercel only (VERCEL is set in its builds). */}
        <Monitoring analytics={process.env.VERCEL === "1"} />
      </body>
    </html>
  );
}
