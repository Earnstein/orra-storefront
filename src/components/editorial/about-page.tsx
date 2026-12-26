import Image from "next/image";

import { Container, Section } from "@/components/primitives";
import type { Shot } from "@/content/about";
import type { ProsePage as Page } from "@/content/prose";
import { ProseItem } from "./prose-page";

/**
 * The case study: the prose page's header and sections, with each section's screenshots after
 * its text at the content width (desktop shots two to a row from md, a phone shot narrower, so it never runs past the screen).
 */
export function AboutPage({ page, shots }: { page: Page; shots: Record<string, Shot[]> }) {
  return (
    <Section spacing="none" className="pb-section">
      <Container className="flex flex-col gap-block py-block">
        <header className="flex max-w-prose flex-col gap-3">
          <p className="eyebrow text-muted-foreground">Orra</p>
          <h1 className="text-headline">{page.title}</h1>
          <p className="text-muted-foreground">{page.summary}</p>
        </header>
        {page.sections.map((section, index) => (
          <section key={section.heading ?? index} className="flex flex-col gap-4">
            {section.heading && <h2 className="max-w-prose text-title">{section.heading}</h2>}
            <div className="flex max-w-prose flex-col gap-4">
              {section.body.map((item, itemIndex) => (
                <ProseItem key={itemIndex} item={item} />
              ))}
            </div>
            {section.heading && shots[section.heading] && <Shots shots={shots[section.heading]} />}
          </section>
        ))}
      </Container>
    </Section>
  );
}

function Shots({ shots }: { shots: Shot[] }) {
  return (
    <div className="mt-4 grid max-w-content grid-cols-1 items-start gap-tile md:grid-cols-2">
      {shots.map((shot) => {
        const phone = shot.height > shot.width;
        return (
          <figure key={shot.src} className={phone ? "flex max-w-64 flex-col gap-2 md:row-span-2 md:max-w-80" : "flex flex-col gap-2"}>
            <Image
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes={phone ? "(min-width: 768px) 320px, 256px" : "(min-width: 768px) 50vw, 100vw"}
              // Served as committed (already WebP at quality 80): with the custom loader, Next's own
              // optimiser route answers 404 to everything (next-server checks loader === "default").
              unoptimized
              className="h-auto w-full border border-border"
            />
            <figcaption className="caption text-muted-foreground">{shot.caption}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
