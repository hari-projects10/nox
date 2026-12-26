import type { Metadata } from "next";

import { site } from "@/lib/site";

/**
 * A page's title, description, address and link preview, kept in step.
 *
 * Next replaces the whole openGraph object rather than merging it, so a page
 * that only set a title was still shared under the home page's name. The
 * card image comes from the opengraph-image file beside each page.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  /** What the page is about; the brand is added after it. */
  title: string;
  description: string;
  path: string;
}): Metadata {
  const full = `${title} | ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      url: path,
      title: full,
      description,
    },
    twitter: { card: "summary_large_image", title: full, description },
  };
}
