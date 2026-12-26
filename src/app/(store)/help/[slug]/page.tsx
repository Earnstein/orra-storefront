import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProsePage } from "@/components/editorial/prose-page";
import { getHelpPage, helpPages } from "@/content/help";
import { pageMetadata } from "@/lib/seo";

// Help pages live in code, so each is prerendered. Unknown slugs (the old size guide among them)
// render on request and must block rather than stream, so notFound() returns a real 404.
export const instant = false;

export function generateStaticParams() {
  return helpPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/help/[slug]">): Promise<Metadata> {
  const page = getHelpPage((await params).slug);
  return page ? pageMetadata({ path: `/help/${page.slug}`, title: page.title, description: page.summary }) : {};
}

export default async function HelpPage({ params }: PageProps<"/help/[slug]">) {
  const page = getHelpPage((await params).slug);
  if (!page) notFound();
  return <ProsePage page={page} />;
}
