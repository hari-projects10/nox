/* eslint-disable @next/next/no-html-link-for-pages --
 * Plain anchors are intentional across this site: RouteTransitionProvider
 * intercepts link clicks to run the curtain sweep before navigating, and
 * next/link would navigate first, skipping the transition entirely.
 */
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, Mail } from "lucide-react";

import { Questions } from "@/components/sections/questions";
import { ServiceMedia } from "@/components/services/service-media";
import { Eyebrow } from "@/components/ui/eyebrow";
import { JsonLd } from "@/components/ui/json-ld";
import { OpenChat } from "@/components/ui/open-chat";
import { pill, PillChip } from "@/components/ui/pill";
import { Reveal } from "@/components/ui/reveal";
import { Rich } from "@/components/ui/rich";
import { SectionHead } from "@/components/ui/section-head";
import { SplitText } from "@/components/ui/split-text";
import { pageMetadata } from "@/lib/page-metadata";
import { breadcrumbs, faqPage, graph, serviceNode, serviceRef, webPage } from "@/lib/schema";
import { getService, type Service, servicePath, SERVICES } from "@/lib/services";
import { site, whatsappWith } from "@/lib/site";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

/* The eight services and nothing else: any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) return {};
  return pageMetadata({
    title: service.title,
    description: service.description,
    path: servicePath(service.slug),
  });
}

const SECTION = "relative px-4 py-16 sm:px-6 md:px-12 md:py-24";
const GRID = "mx-auto grid w-full max-w-[1600px] gap-y-10 lg:grid-cols-12 lg:gap-x-10";

const at = (delay: number) => ({ "--delay": `${delay}s` }) as CSSProperties;

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();

  const path = servicePath(service.slug);
  const start = whatsappWith(`Hi ${site.name}, I'd like to talk about ${service.inline}.`);
  const related = service.related.flatMap((slug) => getService(slug) ?? []);

  return (
    <main>
      {/* ---- What it is ---- */}
      <section className="relative px-4 pb-8 pt-28 sm:px-6 md:px-12 md:pt-36 short:md:pt-28">
        <div className="mx-auto w-full max-w-[1600px]">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,46%)] lg:gap-16">
            <div>
              <nav aria-label="Breadcrumb" className="hero-in" style={at(0)}>
                <Eyebrow as="div">
                  <a href="/services" className="transition-colors duration-300 hover:text-headline">
                    Services
                  </a>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page" className="text-headline">
                    {service.name}
                  </span>
                </Eyebrow>
              </nav>

              <h1 className="mt-7 font-display text-[clamp(2.5rem,4.6vw,4.9rem)] font-medium leading-[0.98] tracking-tighter text-headline">
                <SplitText text={service.headline} stagger={0.012} duration={0.95} auto />
              </h1>

              <div className="hero-in mt-8 max-w-[38rem] space-y-4" style={at(0.2)}>
                {service.answer.map((paragraph, i) => (
                  <p
                    key={paragraph}
                    className={cn(
                      "leading-relaxed",
                      i === 0 ? "text-[17px] text-headline md:text-lg" : "text-base text-ink-soft md:text-[17px]",
                    )}
                  >
                    <Rich>{paragraph}</Rich>
                  </p>
                ))}
              </div>

              <div className="hero-in mt-9 flex flex-wrap gap-3" style={at(0.3)}>
                <a href={start} target="_blank" rel="noopener noreferrer" className={pill("solid", "auto")}>
                  Start a project
                  <PillChip size="auto" />
                </a>
                <a
                  href={`mailto:${site.contact.email}?subject=${encodeURIComponent(service.name)}`}
                  className={pill("ghost", "auto")}
                >
                  Email us
                  <PillChip tone="ghost" size="auto" icon={Mail} turn={false} />
                </a>
              </div>
            </div>

            <div
              className="hero-in relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-night shadow-card ring-1 ring-black/[0.06] md:rounded-[28px] lg:aspect-square lg:max-h-[66svh]"
              style={at(0.12)}
            >
              <ServiceMedia media={service.media} />
            </div>
          </div>

          {/* The last column stays empty: the chat button floats over it. */}
          <dl
            className="hero-in mt-12 grid border-t border-black/10 sm:grid-cols-3 md:mt-16 lg:grid-cols-[1fr_1fr_1fr_11rem]"
            style={at(0.4)}
          >
            {service.glance.map(({ label, value }) => (
              <div
                key={label}
                className="border-b border-black/10 py-5 sm:border-b-0 sm:border-l sm:px-7 sm:py-6 sm:first:border-l-0 sm:first:pl-0"
              >
                <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">{label}</dt>
                <dd className="mt-2.5 max-w-[24rem] text-[15px] leading-snug text-headline md:text-base md:leading-snug">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---- What we build ---- */}
      <section className={SECTION}>
        <div className={GRID}>
          <Reveal className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <SectionHead label="What we build" title={`${service.name}, in practice`} />
          </Reveal>
          <ul className="border-b border-black/10 lg:col-span-7 lg:col-start-6">
            {service.builds.map(({ title, body }) => (
              <Reveal
                as="li"
                key={title}
                className="grid gap-x-10 gap-y-2.5 border-t border-black/10 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-8"
              >
                <h3 className="text-[1.25rem] font-medium leading-snug tracking-tight text-headline md:text-[1.4rem]">
                  {title}
                </h3>
                <p className="text-base leading-relaxed text-ink-soft">{body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- Whether it fits ---- */}
      <section className={SECTION}>
        <div className="mx-auto w-full max-w-[1600px]">
          <Reveal>
            <SectionHead label="Is it right for you?" title={service.fit.title} />
          </Reveal>
          <div className="mt-12 grid gap-x-10 gap-y-12 md:mt-14 md:grid-cols-2 lg:gap-x-20">
            <Fit title="A good fit when" points={service.fit.good} good />
            <Fit title="Better another way when" points={service.fit.not} />
          </div>
        </div>
      </section>

      {/* ---- How we do it ---- */}
      <section className={SECTION}>
        <div className="mx-auto w-full max-w-[1600px]">
          <Reveal>
            <SectionHead label="Our approach" title={service.approach.title} className="max-w-3xl" />
          </Reveal>
          <ol className="mt-12 grid gap-x-10 gap-y-11 sm:grid-cols-2 md:mt-16 xl:grid-cols-4">
            {service.approach.points.map(({ title, body }, i) => (
              <Reveal as="li" key={title} delay={i * 0.08} className="relative border-t border-black/10 pt-7">
                <span
                  aria-hidden="true"
                  className="absolute -top-px left-0 h-px w-14 bg-gradient-to-r from-accent-from to-accent-to"
                />
                <h3 className="text-[1.35rem] font-medium leading-tight tracking-tight text-headline md:text-[1.5rem]">
                  {title}
                </h3>
                <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft">
                  <Rich>{body}</Rich>
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <Proof proof={service.proof} />

      {/* ---- What it costs ---- */}
      <section className={SECTION}>
        <div className={GRID}>
          <Reveal className="lg:col-span-4">
            <SectionHead label="Price and timeline" title="What moves the price" />
          </Reveal>
          <Reveal className="lg:col-span-7 lg:col-start-6" delay={0.1}>
            {service.cost.map((paragraph, i) => (
              <p
                key={paragraph}
                className={cn(
                  i === 0
                    ? "text-[1.3rem] font-medium leading-[1.4] tracking-tight text-headline text-pretty md:text-[1.65rem] md:leading-[1.35]"
                    : "mt-6 max-w-[62ch] text-base leading-relaxed text-ink-soft md:text-[17px]",
                )}
              >
                <Rich>{paragraph}</Rich>
              </p>
            ))}
            <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-ink-soft md:text-[17px]">
              <Rich>
                {`Whatever the size, you approve a written scope with one fixed price and a timeline before any work starts. We are based in ${site.place.name}, and work this way with clients worldwide. See [how a project runs](/services#process).`}
              </Rich>
            </p>
            <a
              href={whatsappWith(`Hi ${site.name}, I'd like a quote for ${service.inline}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className={pill("solid", "md", "mt-9")}
            >
              Get a fixed quote
              <PillChip />
            </a>
          </Reveal>
        </div>
      </section>

      <Questions title={`Questions about ${service.inline}`} questions={service.questions} ask={start} />

      {/* ---- Where to next ---- */}
      <nav aria-labelledby="related-title" className="relative px-4 pb-24 sm:px-6 md:px-12 md:pb-32">
        <div className="mx-auto w-full max-w-[1600px]">
          <Reveal>
            <SectionHead label="Often built together" title="Goes well with" id="related-title" />
          </Reveal>
          <ul className="mt-10 grid border-t border-black/10 md:mt-12 md:grid-cols-3">
            {related.map((other) => (
              <Reveal
                as="li"
                key={other.slug}
                className="group/item border-b border-black/10 md:border-b-0 md:border-l md:first:border-l-0"
              >
                <a
                  href={servicePath(other.slug)}
                  className="group flex h-full items-start justify-between gap-6 rounded-lg py-7 outline-none focus-visible:ring-2 focus-visible:ring-accent-soft/70 md:px-8 md:py-9 md:group-first/item:pl-0"
                >
                  <span>
                    <span className="block font-display text-[1.6rem] font-medium leading-tight tracking-tighter text-headline md:text-[1.9rem]">
                      {other.name}
                    </span>
                    <span className="mt-3 block max-w-xs text-base leading-relaxed text-ink-soft">{other.summary}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="mt-1.5 size-5 shrink-0 text-ink-muted transition-[transform,color] duration-500 ease-out-expo group-hover:rotate-45 group-hover:text-headline"
                    strokeWidth={1.6}
                  />
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
      </nav>

      <JsonLd
        data={graph(
          webPage({
            path,
            name: `${service.title} | ${site.name}`,
            description: service.description,
            updated: service.updated,
            mainEntity: serviceRef(service),
          }),
          serviceNode(service),
          breadcrumbs(["Home", "/"], ["Services", "/services"], [service.name, path]),
          faqPage(path, service.questions),
        )}
      />
    </main>
  );
}

/** One side of the choice: a filled dot for yes, an open one for no. */
function Fit({ title, points, good = false }: { title: string; points: string[]; good?: boolean }) {
  return (
    <Reveal delay={good ? 0 : 0.08}>
      <h3 className="text-[1.25rem] font-medium tracking-tight text-headline md:text-[1.4rem]">{title}</h3>
      <ul className="mt-5">
        {points.map((point) => (
          <li
            key={point}
            className="flex gap-4 border-t border-black/10 py-5 text-base leading-relaxed text-ink-soft md:text-[17px]"
          >
            <span
              aria-hidden="true"
              className={cn(
                "mt-[0.6em] size-2 shrink-0 rounded-full",
                good ? "bg-gradient-to-br from-accent-from to-accent-to" : "ring-[1.5px] ring-inset ring-ink-muted",
              )}
            />
            <span>
              <Rich>{point}</Rich>
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

const CONSOLE = {
  src: "/images/demos/smart-hr-poster.jpg",
  alt: "Smart HR, a demo console by GATVEON: agents handle hiring, pay, leave and compliance while three decisions wait for a person",
};
const PHONE = {
  src: "/images/demos/veloce-floating.webp",
  alt: "Veloce, a demo app by GATVEON: a red electric car with its estimated range, battery level and quick controls",
};

/** Something of our own that shows it: beside the screen itself, when there
    is one to show, and as one large statement when there is not. */
function Proof({ proof }: { proof: Service["proof"] }) {
  const { title, body, visual, action } = proof;
  const away = "href" in action && action.href.startsWith("http");

  const words = (
    <div className="max-w-[36rem] space-y-4 text-base leading-relaxed text-ink-soft md:text-[17px]">
      {body.map((paragraph) => (
        <p key={paragraph}>
          <Rich>{paragraph}</Rich>
        </p>
      ))}
    </div>
  );
  const button =
    "chat" in action ? (
      <OpenChat>{action.label}</OpenChat>
    ) : (
      <a
        href={action.href}
        target={away ? "_blank" : undefined}
        rel={away ? "noopener noreferrer" : undefined}
        className={pill("solid", "md")}
      >
        {action.label}
        <PillChip />
      </a>
    );

  if (!visual) {
    return (
      <section className={SECTION}>
        <Reveal className="mx-auto w-full max-w-[1600px]">
          <Eyebrow>From our own work</Eyebrow>
          <h2 className="mt-7 max-w-[17ch] text-balance font-display text-[clamp(2.5rem,6.3vw,6.5rem)] font-medium leading-[0.98] tracking-tighter text-headline">
            {title}
          </h2>
          <div className="mt-8 grid gap-y-9 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-x-10">
            <div className="lg:order-2 lg:col-span-6 lg:col-start-7">{words}</div>
            <div className="lg:order-1 lg:col-span-6">{button}</div>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section className={SECTION}>
      <div className="mx-auto grid w-full max-w-[1600px] items-center gap-12 lg:grid-cols-[minmax(0,56%)_1fr] lg:gap-16">
        <Reveal className="space-y-9 lg:order-2">
          <SectionHead label="From our own work" title={title}>
            <div className="mt-6">{words}</div>
          </SectionHead>
          {button}
        </Reveal>
        <Reveal className="relative lg:order-1" delay={0.1}>
          {visual === "phone" ? (
            <Image
              src={PHONE.src}
              alt={PHONE.alt}
              width={872}
              height={1744}
              sizes="(min-width: 640px) 320px, 70vw"
              className="mx-auto h-auto w-[70%] max-w-[20rem] drop-shadow-[0_36px_44px_rgb(46_16_101_/_0.3)]"
            />
          ) : (
            <>
              <Image
                src={CONSOLE.src}
                alt={CONSOLE.alt}
                width={1980}
                height={1410}
                sizes="(min-width: 1700px) 900px, (min-width: 1024px) 56vw, 100vw"
                className="h-auto w-full rounded-[18px] shadow-card ring-1 ring-black/[0.06] md:rounded-[28px]"
              />
              {visual === "both" && (
                <Image
                  src={PHONE.src}
                  alt={PHONE.alt}
                  width={872}
                  height={1744}
                  sizes="(min-width: 1024px) 14vw, 26vw"
                  className="absolute -bottom-[9%] right-[5%] h-auto w-[25%] drop-shadow-[0_30px_36px_rgb(46_16_101_/_0.4)]"
                />
              )}
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}
