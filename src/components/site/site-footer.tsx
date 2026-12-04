import { cacheLife } from "next/cache";

import { Container, Grid, TextLink } from "@/components/primitives";
import { Separator } from "@/components/ui/separator";
import { footerNav, site } from "@/lib/site";

export function SiteFooter() {
  return (
    // --ring (focus outline) flips with the text, as on Section tone="inverse".
    <footer className="bg-inverse text-inverse-foreground [--ring:var(--inverse-foreground)]">
      <Container className="flex flex-col gap-block py-section">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <p className="max-w-prose text-title">
            A portfolio demo: shop the catalogue, pay with a test card and try the admin.
          </p>
          <TextLink href={site.repository} label>
            View the code on GitHub
          </TextLink>
        </div>

        <Separator className="bg-inverse-foreground/20" />

        <Grid layout="columns">
          {footerNav.map((group) => (
            <nav key={group.title} aria-label={group.title} className="flex flex-col gap-3">
              <h2 className="eyebrow text-inverse-foreground/60">{group.title}</h2>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href} variant="quiet">
                      {link.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </Grid>

        <Separator className="bg-inverse-foreground/20" />

        <div className="flex flex-col gap-2 caption text-inverse-foreground/60 sm:flex-row sm:justify-between">
          <p>
            © <CopyrightYear /> {site.name}
          </p>
          <p>Prices in {site.currency}</p>
        </div>
      </Container>
    </footer>
  );
}

/**
 * The current year, cached so prerendering doesn't read the clock. Refreshed daily; it expires
 * after a year like the catalogue, because the shortest expiry on a page caps the whole page's.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife({ revalidate: 86_400, expire: 31_536_000 });
  return new Date().getFullYear();
}
