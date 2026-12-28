import { Container, Section, TextLink } from "@/components/primitives";
import type { ProseBody, ProsePage as Page } from "@/content/prose";

/**
 * A help or legal page: the title and summary, then its sections at the prose width. `children`
 * (the cookies table) follows at the content width.
 */
export function ProsePage({ page, children }: { page: Page; children?: React.ReactNode }) {
  return (
    <Section spacing="none" className="pb-section">
      <Container className="flex flex-col gap-block py-block">
        <header className="flex max-w-prose flex-col gap-3">
          <h1 className="text-headline">{page.title}</h1>
          <p className="text-muted-foreground">{page.summary}</p>
        </header>
        {page.sections.map((section, index) => (
          <section key={section.heading ?? index} className="flex max-w-prose flex-col gap-4">
            {section.heading && <h2 className="text-title">{section.heading}</h2>}
            {section.body.map((item, itemIndex) => (
              <ProseItem key={itemIndex} item={item} />
            ))}
          </section>
        ))}
        {children && <div className="max-w-content">{children}</div>}
      </Container>
    </Section>
  );
}

export function ProseItem({ item }: { item: ProseBody }) {
  if (typeof item === "string") return <p>{item}</p>;
  if ("list" in item) {
    return (
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {item.list.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
    );
  }
  return (
    <p>
      {item.text} <TextLink href={item.link.href}>{item.link.label}</TextLink>.
    </p>
  );
}
