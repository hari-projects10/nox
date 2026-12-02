import { IBM_Plex_Mono, Inter_Tight, Schibsted_Grotesk } from "next/font/google";

/*
 * Faces only the Products page uses, in their own module so no other page
 * preloads them.
 */

/** Tighter display cut for the GatWeb shelf, the first thing on the page.
    Exposed as --font-inter-tight. */
export const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-inter-tight",
});

/** Mono labels on the Gati section, a screen down: fetched when shown.
    Exposed as --font-plex-mono. */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  variable: "--font-plex-mono",
  preload: false,
});

/** Sans for the Gati section, a screen down: fetched when shown.
    Exposed as --font-schibsted. */
export const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "800"],
  display: "swap",
  variable: "--font-schibsted",
  preload: false,
});
