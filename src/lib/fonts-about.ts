import { Sora } from "next/font/google";

/**
 * Variable geometric sans for the About page, set through fractional
 * 'wght' values (424, 506, 531...), so it must stay the variable build.
 * Exposed as --font-sora. In its own module so it is preloaded only there.
 */
export const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sora",
});
