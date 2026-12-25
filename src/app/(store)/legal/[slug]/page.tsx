import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CookieTable } from "@/components/editorial/cookie-table";
import { ProsePage } from "@/components/editorial/prose-page";
import { getLegalPage, legalPages } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

// As for help pages: prerendered from code, and unknown slugs block so they get a real 404.
export const instant = false;

export function generateStaticParams() {
  return legalPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const page = getLegalPage((await params).slug);
  return page ? pageMetadata({ path: `/legal/${page.slug}`, title: page.title, description: page.summary }) : {};
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const page = getLegalPage((await params).slug);
  if (!page) notFound();
  return <ProsePage page={page}>{page.slug === "cookies" && <CookieTable />}</ProsePage>;
}
