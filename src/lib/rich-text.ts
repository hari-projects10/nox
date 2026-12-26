/**
 * Copy with links in it, kept as a plain string: "See [our work](/products)."
 *
 * The same string is shown on the page (ui/rich.tsx), described to search
 * engines (schema.ts) and listed in llms.txt, so the three always agree.
 */
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export type Piece = { text: string; href?: string };

export function pieces(copy: string): Piece[] {
  const out: Piece[] = [];
  let at = 0;
  for (const match of copy.matchAll(LINK)) {
    if (match.index > at) out.push({ text: copy.slice(at, match.index) });
    out.push({ text: match[1], href: match[2] });
    at = match.index + match[0].length;
  }
  if (at < copy.length) out.push({ text: copy.slice(at) });
  return out;
}

/** The words alone, for structured data. */
export const plain = (copy: string) => copy.replace(LINK, "$1");

/** The same copy with every link made absolute, for text read off the site. */
export const withAbsoluteLinks = (copy: string, base: URL) =>
  copy.replace(LINK, (_, text: string, href: string) => `[${text}](${new URL(href, base).href})`);
