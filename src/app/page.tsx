import type { Metadata } from "next";

import { Hero } from "@/components/hero/hero";
import { IntroSnap } from "@/components/providers/intro-snap";
import { Capabilities } from "@/components/sections/capabilities";
import { Showcase } from "@/components/sections/showcase";

/* One address for the home page, whichever domain or alias it is reached on. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main>
      <IntroSnap targets={["#services-stage"]} />

      <Hero />

      <Capabilities />

      <Showcase />
    </main>
  );
}
