import type { NavLink } from "@/lib/site";

/** A paragraph, a bulleted list, or a paragraph ending in a link (rendered "text label."). */
export type ProseBody = string | { list: string[] } | { text: string; link: NavLink };

/**
 * A help or legal page: a title, a one-line summary (also its meta description) and sections of
 * paragraphs and lists, rendered at the prose width by `ProsePage`.
 */
export type ProsePage = {
  slug: string;
  title: string;
  summary: string;
  sections: { heading?: string; body: ProseBody[] }[];
};
