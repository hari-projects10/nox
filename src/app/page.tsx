import type { Metadata } from "next";

import { Hero } from "@/components/hero/hero";
import { IntroSnap } from "@/components/providers/intro-snap";
import { Capabilities } from "@/components/sections/capabilities";
import { Questions } from "@/components/sections/questions";
import { Showcase } from "@/components/sections/showcase";
import { JsonLd } from "@/components/ui/json-ld";
import { HOME_UPDATED } from "@/lib/pages";
import { STUDIO_QUESTIONS } from "@/lib/questions";
import { faqPage, graph, webPage } from "@/lib/schema";
import { site } from "@/lib/site";

/* One address for the home page, whichever domain or alias it is reached on. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main>
      <IntroSnap targets={["#services-stage"]} />

      <Hero />

      <Capabilities />

      <Showcase />

      <Questions title="Good to know before we talk" questions={STUDIO_QUESTIONS} />

      <JsonLd
        data={graph(
          webPage({ path: "/", name: site.name, description: site.definition, updated: HOME_UPDATED }),
          faqPage("/", STUDIO_QUESTIONS),
        )}
      />
    </main>
  );
}
