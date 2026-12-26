import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { AuroraField } from "@/components/background/aurora-field";
import { ChatWidget } from "@/components/chat/chat-widget";
import { SiteFooter } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import {
  PageTransition,
  RouteTransitionProvider,
} from "@/components/providers/route-transition";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { FilmGrain } from "@/components/ui/film-grain";
import { JsonLd } from "@/components/ui/json-ld";
import { bodoni, inter } from "@/lib/fonts";
import { graph, organization, website } from "@/lib/schema";
import { site } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";

import "./globals.css";

/* Search results show the title and description, not the hero, so both say
   plainly what the studio does: the brand name alone gives Google nothing to
   match a search against. */
const TITLE = `${site.name} | Web, AI and App Development Studio`;
const DESCRIPTION =
  "GATVEON is a studio based in Kerala, India, building AI agents, software, websites and mobile apps for clients worldwide. Tell us about your project.";

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: TITLE,
    template: `%s | ${site.name}`,
  },
  description: DESCRIPTION,
  /* Link previews in WhatsApp, LinkedIn, Slack and X. The card image is
     app/opengraph-image.tsx. These are the home page's; every other page
     sets its own (lib/page-metadata.ts). */
  openGraph: {
    type: "website",
    siteName: site.name,
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#F9F9F9",
  colorScheme: "light",
};

/**
 * Layer order, back to front:
 *
 *   html background   off-white ground (set in globals.css)
 *  -z-10  AuroraField   fixed pastel wash
 *   z-10  page content + footer
 *   z-30  Navbar        floating chrome
 *   z-40  FilmGrain     unifies DOM and WebGL into one photographic plane
 *   z-[900]  route curtain
 *
 * body carries no background-color on purpose: it would paint over the
 * negative z-index aurora layer.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${bodoni.variable}`}>
      <head>
        {/* Runs before hydration on purpose. The browser restores the last
            scroll offset around the load event — later than any React effect
            — so opting out from a component is already too late and the page
            re-opens parked mid-document. Nothing repeats it once the page is
            interactive: by then, on a slow phone, whoever is not at the top
            scrolled there to read. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'if("scrollRestoration" in history){history.scrollRestoration="manual"}' +
              'if(!location.hash){window.scrollTo(0,0)}',
          }}
        />
        {/* Tells search engines that GATVEON is an organisation with this
            site, logo and inbox, which is what lets a search for the name
            show the site. Each page adds what it is about itself. */}
        <JsonLd data={graph(organization, website)} />
      </head>
      <body className="font-sans text-ink antialiased">
        <SmoothScroll>
          <RouteTransitionProvider>
            <AuroraField />

            <Navbar />

            {/* Never transformed: a transform here would put the whole site
                on one layer to re-composite every scroll frame, and resample
                its text while it moved. */}
            <div className="relative z-10">
              <PageTransition>{children}</PageTransition>
              <SiteFooter />
            </div>
          </RouteTransitionProvider>
        </SmoothScroll>

        <FilmGrain />

        <ChatWidget />
      </body>
    </html>
  );
}
