import type { Metadata } from "next";

import { AboutPage } from "@/components/editorial/about-page";
import { aboutPage, aboutShots } from "@/content/about";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: aboutPage.title,
  description: aboutPage.summary,
  images: [{ url: "/case-study/home-desktop.webp", alt: aboutShots["What you can try"][0].alt }],
});

export default function About() {
  return <AboutPage page={aboutPage} shots={aboutShots} />;
}
