"use client";

import { type CSSProperties, useCallback, useEffect, useState } from "react";
import { preconnect } from "react-dom";
import { motion } from "framer-motion";

import { DemoPreview } from "@/components/demos/demo-preview";
import { ProductDemo } from "@/components/demos/product-demo";
import { Eyebrow } from "@/components/ui/eyebrow";
import { pill, PillChip } from "@/components/ui/pill";
import { DEMOS, OPEN_DEMO, type DemoId } from "@/lib/demos";
import { SplitText } from "@/components/ui/split-text";
import { EASE_OUT_EXPO } from "@/lib/site";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  The surfaces we deploy into                                       */
/* ------------------------------------------------------------------ */

type Surface = {
  /** Which live system stands as proof of this surface. */
  demo: DemoId;
  label: string;
  headline: string;
  body: string;
  capabilities: string[];
  action: string;
  /** `top` crops a console at the fold; `contain` shows a device whole. */
  fit: "top" | "contain";
  /** Browser furniture reads as a console; a device needs none. */
  chrome: boolean;
  /** A device shown whole floats on the page itself instead of sitting in
      a card: the live demo with its page made transparent, a still of the
      same, and where the device sits in that frame (in the demo's design
      pixels) so the page can cast its shadow. */
  float?: { src: string; poster: string; device: DeviceBox };
};

type DeviceBox = { x: number; y: number; width: number; height: number; radius: number };

const surfaces: Surface[] = [
  {
    demo: "smart-hr",
    label: "Enterprise web",
    headline: "The Console a Company Runs On.",
    body:
      "Operations platforms where the work actually happens: orchestration, live queues, approvals and audit. Built for the teams that keep a business moving, and for the volume they move it at.",
    capabilities: [
      "Multi-agent orchestration",
      "Role-based access and audit",
      "Real-time operational queues",
    ],
    action: "Open the console demo",
    fit: "top",
    chrome: true,
  },
  {
    demo: "veloce",
    label: "Native mobile",
    headline: "The Device It Is Carried On.",
    body:
      "Applications that hold up away from the desk: streaming telemetry, hardware-grade rendering, and interfaces that stay readable at a glance in a moving vehicle or on a factory floor.",
    capabilities: [
      "Live device telemetry",
      "Real-time 3D rendering",
      "Glanceable, one-handed interfaces",
    ],
    action: "Open the app demo",
    fit: "contain",
    chrome: false,
    float: {
      src: "/demos/veloce/index.html?float",
      poster: "/images/demos/veloce-floating.webp",
      /* The phone in its 436x872 frame: 384x812, corners of 54. */
      device: { x: 26, y: 30, width: 384, height: 812, radius: 54 },
    },
  },
];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-120px" },
  transition: { duration: 1, delay, ease: EASE_OUT_EXPO },
});

/* ------------------------------------------------------------------ */
/*  One surface                                                       */
/* ------------------------------------------------------------------ */

function SurfaceRow({
  surface,
  index,
  onOpen,
}: {
  surface: Surface;
  index: number;
  onOpen: (demo: DemoId) => void;
}) {
  const demo = DEMOS[surface.demo];
  const flipped = index % 2 === 1;

  return (
    <article>
      <div className="grid grid-cols-12 items-start gap-y-10 md:gap-x-10 lg:gap-x-16">
        {/* ---- Statement ---- */}
        <motion.div
          {...reveal()}
          className={cn("col-span-12 lg:col-span-4 2xl:col-span-5", flipped && "lg:order-2")}
        >
          <Eyebrow>{surface.label}</Eyebrow>

          <h3 className="mt-6 font-display text-[clamp(1.75rem,2.6vw,2.75rem)] font-medium leading-[1.04] tracking-tighter text-headline">
            {surface.headline}
          </h3>

          <p className="mt-5 max-w-md text-base leading-relaxed text-ink-soft md:text-[17px]">
            {surface.body}
          </p>

          <ul className="mt-7 max-w-md">
            {surface.capabilities.map((capability) => (
              <li key={capability} className="flex items-center gap-3 py-2 text-[15px] text-ink-soft">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-gradient-to-br from-accent-from to-accent-to"
                />
                {capability}
              </li>
            ))}
          </ul>

          <button type="button" onClick={() => onOpen(surface.demo)} className={pill("solid", "md", "mt-8")}>
            {surface.action}
            <PillChip />
          </button>
        </motion.div>

        {/* ---- Proof: the system itself, running ---- */}
        <motion.div
          {...reveal(0.1)}
          className={cn(
            "col-span-12 w-full lg:col-span-8 2xl:col-span-7 2xl:max-w-[840px]",
            flipped ? "lg:order-1 2xl:justify-self-start" : "2xl:justify-self-end",
          )}
        >
          {surface.float ? (
            <FloatingDevice surface={surface} float={surface.float} onOpen={onOpen} />
          ) : (
            <button
              type="button"
              onClick={() => onOpen(surface.demo)}
              className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[22px] text-left shadow-card outline-none ring-1 ring-black/[0.06] focus-visible:ring-2 focus-visible:ring-accent-soft/70 md:rounded-[28px]"
            >
              {/* Poster beneath the live frame: what phones and slow links get. */}
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(120% 120% at 20% 0%, rgba(124,58,237,0.13), transparent 60%), ${demo.background}`,
                }}
              />

              {surface.chrome ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 z-20 flex h-9 items-center gap-1.5 border-b border-black/[0.06] bg-gradient-to-b from-[#fcfcfd] to-[#f2f2f5] px-4"
                >
                  <span className="truncate text-[11px] text-black/35">{demo.url}</span>
                  {/* The product's name, where a browser shows its tab. */}
                  <span className="ml-auto shrink-0 pl-3 text-[11px] font-medium text-headline/60">{demo.name}</span>
                </span>
              ) : null}

              <span className={cn("absolute inset-0", surface.chrome && "top-9")}>
                <DemoPreview
                  src={demo.src}
                  title={`${demo.name} preview`}
                  design={demo.design}
                  background={demo.background}
                  fit={surface.fit}
                  poster={demo.poster}
                />
              </span>

              {/* Always shown where there is no hover to reveal it. */}
              <span
                className={pill(
                  "inverse",
                  "sm",
                  "absolute bottom-3 right-3 z-20 transition-[opacity,box-shadow] duration-500 md:bottom-4 md:right-4 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100",
                )}
              >
                Open<span className="sr-only"> {demo.name}</span>
                <PillChip tone="inverse" size="sm" />
              </span>
            </button>
          )}
        </motion.div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  A device, floating                                                */
/* ------------------------------------------------------------------ */

/**
 * A device shown whole floats on the page, like a product in a photograph:
 * no card, no backdrop of its own. Its shadow is cast by this page, traced
 * round the device's outline, outside the frame that runs the demo, so no
 * frame edge can ever cut it off.
 */
function FloatingDevice({
  surface,
  float: { src, poster, device },
  onOpen,
}: {
  surface: Surface;
  float: NonNullable<Surface["float"]>;
  onOpen: (demo: DemoId) => void;
}) {
  const demo = DEMOS[surface.demo];
  const { width, height } = demo.design;
  const pct = (part: number, whole: number) => `${(part / whole) * 100}%`;
  const outline: CSSProperties = {
    left: pct(device.x, width),
    top: pct(device.y, height),
    width: pct(device.width, width),
    height: pct(device.height, height),
    borderRadius: `${pct(device.radius, device.width)} / ${pct(device.radius, device.height)}`,
  };

  return (
    <button
      type="button"
      onClick={() => onOpen(surface.demo)}
      className="group block w-full cursor-pointer rounded-[28px] text-left outline-none focus-visible:ring-2 focus-visible:ring-accent-soft/70"
    >
      {/* Taller on small screens, where a wide frame would leave the phone
          small; as wide as the console window beside it from lg. */}
      <span className="relative block aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[16/10]">
        {/* Lifts a little under the pointer, its shadow opening beneath it. */}
        <span className="absolute inset-0 transition-transform duration-700 ease-out-expo motion-safe:lg:group-hover:-translate-y-1.5">
          {/* The frame as the preview fits it (whole, 92% of the height),
              and in it the device's outline, casting the shadow. */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[92%] -translate-x-1/2 -translate-y-1/2"
            style={{ aspectRatio: `${width} / ${height}` }}
          >
            <span
              className="absolute shadow-[0_34px_60px_-30px_rgb(46_16_101_/_0.42),0_14px_28px_-16px_rgb(46_16_101_/_0.28)] transition-shadow duration-700 ease-out-expo lg:group-hover:shadow-[0_48px_78px_-32px_rgb(46_16_101_/_0.48),0_18px_34px_-18px_rgb(46_16_101_/_0.3)]"
              style={outline}
            />
          </span>

          <DemoPreview
            src={src}
            title={`${demo.name} preview`}
            design={demo.design}
            background="transparent"
            fit="contain"
            poster={poster}
          />
        </span>
      </span>

      {/* Beneath the device, not on a card corner: always shown where there
          is no hover to reveal it. */}
      <span
        className={pill(
          "ghost",
          "sm",
          "mx-auto mt-1 flex w-fit transition-[opacity,background-color,box-shadow,color] duration-500 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100",
        )}
      >
        Open {demo.name}
        <PillChip tone="ghost" size="sm" />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Section                                                           */
/* ------------------------------------------------------------------ */

/**
 * The demos pull fonts and three.js from these. The connections open when a
 * pointer, a finger or the keyboard first reaches the demos: a moment before
 * they are needed, and never for the many visitors who don't open one.
 */
function connectForDemos() {
  preconnect("https://fonts.googleapis.com");
  preconnect("https://fonts.gstatic.com", { crossOrigin: "anonymous" });
  preconnect("https://cdn.jsdelivr.net", { crossOrigin: "anonymous" });
}

export function Deployments() {
  const [demo, setDemo] = useState<DemoId>("smart-hr");
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const openDemo = useCallback((id: DemoId) => {
    setDemo(id);
    setIsDemoOpen(true);
  }, []);
  const closeDemo = useCallback(() => setIsDemoOpen(false), []);

  /* Others can open a demo too (the assistant does); answering the request
     tells them it was handled here. */
  useEffect(() => {
    const onRequest = (event: Event) => {
      const { id } = (event as CustomEvent<{ id: DemoId }>).detail;
      if (!(id in DEMOS)) return;
      event.preventDefault();
      openDemo(id);
    };
    window.addEventListener(OPEN_DEMO, onRequest);
    return () => window.removeEventListener(OPEN_DEMO, onRequest);
  }, [openDemo]);

  return (
    <section id="work" className="relative px-4 sm:px-6 py-20 md:px-12 md:py-28">
      <div className="mx-auto w-full max-w-[1600px]">
        {/* ---- Section header ---- */}
        <header className="mb-12 grid grid-cols-12 items-end gap-y-8 md:mb-16 md:gap-x-10">
          <div className="col-span-12 lg:col-span-7">
            <Eyebrow className="mb-6">Deployment surfaces</Eyebrow>
            <h2
              aria-label="Where Our Systems Run"
              className="font-display text-[clamp(2.25rem,4.4vw,4.5rem)] font-medium leading-[1.02] tracking-tighter text-headline"
            >
              <SplitText text="Where Our Systems Run" inView stagger={0.03} />
            </h2>
          </div>

          <motion.p
            {...reveal(0.2)}
            className="col-span-12 max-w-lg text-base leading-relaxed text-ink-soft md:text-[17px] lg:col-span-5 lg:justify-self-end"
          >
            Every engagement ends the same way: a working system, on the surfaces the
            business actually operates on. The two below are demo builds of that work,
            fully interactive. Open either one and use it.
          </motion.p>
        </header>

        <div className="flex flex-col gap-14 md:gap-20" onPointerEnter={connectForDemos} onFocus={connectForDemos}>
          {surfaces.map((surface, i) => (
            <SurfaceRow key={surface.demo} surface={surface} index={i} onOpen={openDemo} />
          ))}
        </div>
      </div>

      <ProductDemo id={demo} open={isDemoOpen} onClose={closeDemo} />
    </section>
  );
}
