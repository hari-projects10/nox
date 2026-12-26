import type { MetadataRoute } from "next";

import { PAGES } from "@/lib/pages";
import { SITE_URL } from "@/lib/site-url";

/* The date is the day a page's content changed, not the day of the build: a
   sitemap that says everything is new every time soon stops being believed.
   /studio is a stub, kept out until it is real. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, updated }) => ({
    url: new URL(path, SITE_URL).href,
    lastModified: updated,
  }));
}
