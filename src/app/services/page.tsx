import type { CSSProperties } from "react";
import { ArrowDown } from "lucide-react";

import { Questions } from "@/components/sections/questions";
import { ServiceIndex } from "@/components/services/service-index";
import { Eyebrow } from "@/components/ui/eyebrow";
import { JsonLd } from "@/components/ui/json-ld";
import { pill, PillChip } from "@/components/ui/pill";
import { Reveal } from "@/components/ui/reveal";
import { SectionHead } from "@/components/ui/section-head";
import { SplitText } from "@/components/ui/split-text";
import { pageMetadata } from "@/lib/page-metadata";
import { SERVICES_UPDATED } from "@/lib/pages";
import { SERVICES_QUESTIONS } from "@/lib/questions";
import { breadcrumbs, faqPage, graph, serviceList, webPage } from "@/lib/schema";
import { PROCESS, servicePath, SERVICES } from "@/lib/services";
import { site } from "@/lib/site";

const TITLE = "AI, Software, Web and App Development Services";
const DESCRIPTION =
  "AI agents, AI systems, software, websites, mobile apps, automation, design and video editing from one studio, based in Kerala, India, working worldwide.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/services" });

const at = (delay: number) => ({ "--delay": `${delay}s` }) as CSSProperties;

export default function ServicesPage() {
  return (
    <main>
      {/* ---- What we do ---- */}
      <section className="relative px-4 pt-28 sm:px-6 md:px-12 md:pt-40 short:md:pt-32">
        <div className="mx-auto w-full max-w-[1600px]">
          <div className="hero-in" style={at(0)}>
            <Eyebrow>Services</Eyebrow>
          </div>
          <h1 className="mt-7 max-w-[15ch] font-display text-[clamp(2.75rem,6.3vw,6.5rem)] font-medium leading-[0.96] tracking-tighter text-headline sm:max-w-[24ch]">
            <SplitText text="AI, software and design, built by one studio" stagger={0.012} duration={0.95} auto />
          </h1>

          <div className="mt-10 grid gap-y-9 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-x-10">
            <div className="hero-in max-w-xl text-pretty text-base leading-relaxed text-ink-soft md:text-[17px] lg:order-2 lg:col-span-6 lg:col-start-7" style={at(0.2)}>
              <p>
                {site.name} is a design and engineering studio based in {site.place.name}, working with
                clients worldwide. We build AI agents, AI systems, custom software, websites and mobile
                apps, and we take care of automation, design and video editing. Bring us in for one of
                them, or for the whole product, from idea to launch.
              </p>
            </div>
            <div className="hero-in flex flex-wrap gap-3 lg:order-1 lg:col-span-6" style={at(0.3)}>
              <a href={site.contact.whatsapp.start} target="_blank" rel="noopener noreferrer" className={pill("solid", "auto")}>
                Start a project
                <PillChip size="auto" />
              </a>
              <a href="#process" className={pill("ghost", "auto")}>
                How a project runs
                <PillChip tone="ghost" size="auto" icon={ArrowDown} turn={false} />
              </a>
            </div>
          </div>

          <div className="hero-in mt-16 md:mt-24" style={at(0.4)}>
            <ServiceIndex
              entries={SERVICES.map(({ slug, name, summary, image }) => ({
                href: servicePath(slug),
                name,
                summary,
                image,
              }))}
            />
          </div>
        </div>
      </section>

      {/* ---- How a project runs ---- */}
      <section id="process" className="relative scroll-mt-10 px-4 pb-4 pt-24 sm:px-6 md:px-12 md:pt-36">
        <div className="mx-auto w-full max-w-[1600px]">
          <Reveal className="grid gap-y-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
            <SectionHead label="How a project runs" title="Four steps, no surprises" className="lg:col-span-6" />
            <p className="max-w-lg text-base leading-relaxed text-ink-soft md:text-[17px] lg:col-span-5 lg:col-start-8 lg:justify-self-end">
              Every project follows the same path, whatever we are building. You know the price and the
              timeline before any work begins.
            </p>
          </Reveal>
          <ol className="mt-12 grid gap-x-10 gap-y-11 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
            {PROCESS.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 0.08} className="relative border-t border-black/10 pt-7">
                <span
                  aria-hidden="true"
                  className="absolute -top-px left-0 h-px w-14 bg-gradient-to-r from-accent-from to-accent-to"
                />
                <h3 className="text-[1.6rem] font-medium leading-none tracking-tighter text-headline md:text-[1.9rem]">
                  {step.title}
                </h3>
                <p className="mt-4 max-w-sm text-base leading-relaxed text-ink-soft">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <Questions title="Choosing where to start" questions={SERVICES_QUESTIONS} />

      <JsonLd
        data={graph(
          webPage({
            path: "/services",
            name: `${TITLE} | ${site.name}`,
            description: DESCRIPTION,
            updated: SERVICES_UPDATED,
            type: "CollectionPage",
            mainEntity: serviceList,
          }),
          breadcrumbs(["Home", "/"], ["Services", "/services"]),
          faqPage("/services", SERVICES_QUESTIONS),
        )}
      />
    </main>
  );
}
