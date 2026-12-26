"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

import { BeforeAfter } from "@/components/ui/before-after";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SplitText } from "@/components/ui/split-text";
import { EASE_OUT_EXPO } from "@/lib/site";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  The in-house toolchain                                            */
/* ------------------------------------------------------------------ */

type Tool = {
  id: string;
  name: string;
  /** The problem domain it belongs to, not a product category. */
  discipline: string;
  description: string;
  /** What it does, in the language an engineer would use. */
  specs: string[];
  image: string;
  alt: string;
  /** How the processed layer is composited for this tool. */
  process: "grade" | "reframe" | "isolate";
  /** A pre-rendered result, where the effect cannot be faked in CSS. */
  processed?: string;
};

const tools: Tool[] = [
  {
    id: "chroma-90",
    name: "Chroma-90",
    discipline: "Colour science",
    description:
      "A programmatic film stock. It models the response of 1990s emulsion: channel crosstalk, highlight roll-off, and the warmth that came from the chemistry rather than the lens. Then it applies that as a grade that holds its character across an entire library.",
    specs: [
      "Emulsion response model",
      "Per-channel transfer curves",
      "Deterministic across batches",
    ],
    image: "/images/chroma-90.jpg",
    alt: "Portrait used to demonstrate film colour grading",
    process: "grade",
  },
  {
    id: "align-ai",
    name: "Align AI",
    discipline: "Composition",
    description:
      "Group framing that corrects itself. It reads posture and relative height across every subject in the frame, then re-centres and levels the composition so nobody ends up cropped, leaning, or lost behind the person in front of them.",
    specs: [
      "Multi-subject pose read",
      "Relative-height normalisation",
      "Automatic reframe and level",
    ],
    image: "/images/align-ai.jpg",
    alt: "Four people of differing heights framed together at sunset",
    process: "reframe",
  },
  {
    id: "depth-isolate",
    name: "Depth Isolate",
    discipline: "Depth and matting",
    description:
      "Subject-aware depth separation. It estimates depth from a single frame, cuts a matte that survives hair and edges, and synthesises the defocus behind it: a wide-aperture result from a lens that never had one.",
    specs: [
      "Monocular depth estimate",
      "Edge-accurate matte",
      "Synthesised optical defocus",
    ],
    image: "/images/depth-isolate.jpg",
    alt: "Close-up portrait used to demonstrate subject and background separation",
    process: "isolate",
    /* Rendered offline from a matte of the subject: the wall is defocused
       with her masked out, so no hair colour bleeds into the blur, and she
       is laid back over it sharp, from forehead to shoulders. */
    processed: "/images/depth-isolate-after.jpg",
  },
];

/* Processing recipes, expressed as compositing on the source frame. */
const GRADE: CSSProperties = {
  filter:
    "sepia(0.3) saturate(1.5) contrast(1.18) brightness(1.05) hue-rotate(-6deg)",
};
const REFRAME: CSSProperties = {
  transform: "scale(1.08) rotate(-2deg)",
  filter: "brightness(1.03) contrast(1.04)",
};

const SIZES = "(max-width: 768px) 100vw, 66vw";

function Frame({
  tool,
  src = tool.image,
  style,
  className,
}: {
  tool: Tool;
  src?: string;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={tool.alt}
      fill
      sizes={SIZES}
      style={style}
      className={cn("object-cover", className)}
    />
  );
}

function processedLayer(tool: Tool) {
  if (tool.process === "grade") return <Frame tool={tool} style={GRADE} />;
  if (tool.process === "reframe") return <Frame tool={tool} style={REFRAME} />;
  return <Frame tool={tool} src={tool.processed} />;
}

/* ------------------------------------------------------------------ */
/*  Section                                                           */
/* ------------------------------------------------------------------ */

export function Labs() {
  const [activeId, setActiveId] = useState(tools[0].id);
  const active = tools.find((tool) => tool.id === activeId) ?? tools[0];

  return (
    <section id="labs" className="relative px-4 sm:px-6 py-20 md:px-12 md:py-28">
      <div className="mx-auto w-full max-w-[1600px]">
        {/* ---- Section header ---- */}
        <header className="mb-10 grid grid-cols-12 items-end gap-y-8 md:mb-14 md:gap-x-10">
          <div className="col-span-12 lg:col-span-7">
            <Eyebrow className="mb-6">Applied research</Eyebrow>
            <h2
              aria-label="Vision Engineering"
              className="font-display text-[clamp(2.25rem,4.4vw,4.5rem)] font-medium leading-[1.02] tracking-tighter text-headline"
            >
              <SplitText text="Vision Engineering" inView stagger={0.03} />
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 1, delay: 0.15, ease: EASE_OUT_EXPO }}
            className="col-span-12 max-w-lg text-base leading-relaxed text-ink-soft md:text-[17px] lg:col-span-5 lg:justify-self-end"
          >
            Client work keeps running into capabilities no library ships. When it does,
            we build the instrument ourselves, and it stays in the toolchain. Drag any
            frame to run it.
          </motion.p>
        </header>

        {/* ---- Tool switcher ----
             The site's pill tabs, the same as the product tabs at the top
             of the page: numbered, the open one in ink. */}
        <div
          role="tablist"
          aria-label="Vision tools"
          className="inline-flex max-w-full items-center gap-1 rounded-full bg-white/75 p-1 shadow-[0_8px_24px_-16px_rgb(46_16_101_/_0.45)] ring-1 ring-black/[0.08] backdrop-blur-md"
        >
          {tools.map((tool, i) => {
            const isActive = tool.id === activeId;

            return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${tool.id}-stage`}
                onClick={() => setActiveId(tool.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-accent-soft/70 sm:px-4 md:px-5 md:py-2.5 md:text-[15px]",
                  isActive ? "bg-headline text-white" : "text-headline hover:bg-accent-wash",
                )}
              >
                <span
                  className={cn(
                    "hidden text-[10.5px] tabular-nums sm:inline",
                    isActive ? "text-white/55" : "text-ink-muted",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                {tool.name}
              </button>
            );
          })}
        </div>

        {/* ---- Stage ---- */}
        <div
          id={`${active.id}-stage`}
          role="tabpanel"
          aria-label={active.name}
          className="mt-10 grid grid-cols-12 gap-y-10 md:mt-12 md:gap-x-10 lg:gap-x-16"
        >
          <div className="col-span-12 lg:col-span-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              >
                <BeforeAfter
                  before={<Frame tool={active} />}
                  after={processedLayer(active)}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="col-span-12 lg:col-span-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              >
                <Eyebrow className="mb-5">{active.discipline}</Eyebrow>

                <p className="max-w-lg text-base leading-relaxed text-ink-soft md:text-[17px]">
                  {active.description}
                </p>

                <ul className="mt-7 max-w-lg">
                  {active.specs.map((spec) => (
                    <li key={spec} className="flex items-center gap-3 py-2 text-[15px] text-ink-soft">
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full bg-gradient-to-br from-accent-from to-accent-to"
                      />
                      {spec}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
