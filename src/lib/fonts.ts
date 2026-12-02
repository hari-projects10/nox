import { Bodoni_Moda, Inter } from "next/font/google";

/*
 * Fonts used across the site. Next preloads a font on every route whose
 * layout imports its module, so page-specific faces live in their own
 * modules (fonts-about.ts, fonts-products.ts) and are only preloaded on the
 * page that shows them first.
 */

/**
 * Body, UI and display face. Variable weight, exposed as --font-inter;
 * --font-display points here too, so headings and body share one family.
 */
export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

/**
 * Editorial serif for cinematic headlines. Exposed as --font-bodoni.
 * Only the services stage uses it, below the fold of one page, so it is
 * fetched when that text renders instead of being preloaded everywhere.
 */
export const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bodoni",
  preload: false,
});
