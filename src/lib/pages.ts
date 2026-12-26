import { SERVICES, servicePath } from "@/lib/services";

/**
 * Every page meant to be found, and the date its content last really changed.
 *
 * The dates go to search engines (sitemap.xml and each page's structured
 * data), which trust them only while they are true: change one with the
 * page's words, never just because the site was deployed.
 */
export const HOME_UPDATED = "2026-12-26";
export const PRODUCTS_UPDATED = "2026-12-26";
export const ABOUT_UPDATED = "2026-12-26";
export const SERVICES_UPDATED = "2026-12-26";

export const PAGES: { path: string; updated: string }[] = [
  { path: "/", updated: HOME_UPDATED },
  { path: "/services", updated: SERVICES_UPDATED },
  ...SERVICES.map(({ slug, updated }) => ({ path: servicePath(slug), updated })),
  { path: "/products", updated: PRODUCTS_UPDATED },
  { path: "/about", updated: ABOUT_UPDATED },
];
