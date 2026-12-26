"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { Eyebrow } from "@/components/ui/eyebrow";
import { pill, PillChip } from "@/components/ui/pill";
import { PHONE, phoneCut } from "@/lib/clips";
import { AMBIENT_VIDEO, EASE_OUT_EXPO } from "@/lib/site";
import { cn } from "@/lib/utils";

type Row = {
  id: string;
  /** The row's label, as every section on the page has one. */
  label: string;
  title: string;
  body: string;
  action: { label: string; href: string; external?: boolean };
  video: string;
  /** Where the footage is cropped into its frame. */
  focus: string;
  /**
   * "card": a rounded card painted to match the footage, so it never
   * flashes a different colour. "blend": footage shot on white, with the
   * white keyed out so the subject sits straight on the page.
   */
  frame: { kind: "card"; bg: string } | { kind: "blend" };
  /** Play through once and hold the last frame, instead of looping. */
  once?: boolean;
};

/** The filter that keys white out of "blend" footage (defined below). */
const KEY_WHITE = "nx-key-white";

/**
 * The keyed footage fades out before its frame's edges, most of all at the
 * foot, where the hand rises out of the mist it was filmed in. Keying has
 * already cleared the backdrop; this only softens the cut through the hand.
 */
const BLEND_MASK =
  "linear-gradient(to bottom, transparent 0%, #000 7%, #000 64%, transparent 100%)," +
  "linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)";

const ROWS: Row[] = [
  {
    id: "aim",
    label: "The studio",
    title: "Technology with a human touch",
    body: "AI, software and digital products that listen, adapt and get the job done. Natural for your customers, dependable for your team.",
    action: { label: "Meet the studio", href: "/about" },
    video: "/videos/hand.mp4",
    focus: "50% 30%",
    frame: { kind: "blend" },
    once: true,
  },
  {
    id: "focus",
    label: "Our products",
    title: "From scattered to focused",
    body: "We bring your tools, data and ideas into one clear plan and one connected system, built with precision and handed over ready to work.",
    action: { label: "See our products", href: "/products" },
    video: "/videos/lens.mp4",
    focus: "56% 50%",
    frame: { kind: "card", bg: "#05090f" },
  },
];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-120px" },
  transition: { duration: 1, delay, ease: EASE_OUT_EXPO },
});

/**
 * True once the element is within half a screen of the viewport. Footage
 * below the fold waits until then, so it never competes with the hero for
 * bandwidth on the way in.
 */
function useNear(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, near]);
  return near;
}

/** A looping clip, fetched when near and decoded only while on screen. */
function LoopVideo({ src, focus }: { src: string; focus: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const near = useNear(video);

  useEffect(() => {
    const el = video.current;
    if (!el || !near) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);

  return (
    <video
      ref={video}
      {...AMBIENT_VIDEO}
      muted
      loop
      playsInline
      preload={near ? "auto" : "none"}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: focus }}
    >
      {near && (
        <>
          <source src={phoneCut(src)} type="video/mp4" media={PHONE} />
          <source src={src} type="video/mp4" />
        </>
      )}
    </video>
  );
}

/**
 * Footage that plays once each time it comes into view and then holds its
 * last frame: the hand rises, opens and stays open. Leaving the screen
 * rewinds it, so scrolling back (or reloading) plays it again.
 */
function PlayOnceVideo({ src, focus }: { src: string; focus: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const near = useNear(video);

  useEffect(() => {
    const el = video.current;
    if (!el || !near) return;

    /* Reduced motion: show the open hand, no movement. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const toEnd = () => {
        el.currentTime = Math.max(0, el.duration - 0.05);
      };
      if (el.readyState >= 1) toEnd();
      else el.addEventListener("loadedmetadata", toEnd, { once: true });
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.4) {
          /* Already played and still holding: leave it open. */
          if (el.ended || (!el.paused && el.currentTime > 0)) return;
          el.currentTime = 0;
          void el.play().catch(() => {});
        } else if (!entry.isIntersecting) {
          el.pause();
          el.currentTime = 0;
        }
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);

  return (
    <video
      ref={video}
      {...AMBIENT_VIDEO}
      src={near ? src : undefined}
      muted
      playsInline
      preload={near ? "auto" : "none"}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: focus }}
    />
  );
}

/** Two short statements, each beside its footage. */
export function Showcase() {
  return (
    <div className="px-4 py-20 sm:px-6 md:px-12 md:py-28">
      {/* Keys white out of footage filmed on white. Each pixel becomes black
          at an opacity equal to its darkness, so the footage lands on the
          page as a multiply would: the backdrop (95% white and up) vanishes,
          and the hand's shadows take on the colour of the page behind them.
          A blend mode cannot do this here, as the page's background is
          painted outside this layer's stacking context. */}
      <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute">
        <filter id={KEY_WHITE} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2238 -0.7528 -0.076 0 1" />
        </filter>
      </svg>

      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-16 md:gap-24">
        {ROWS.map((row, i) => {
          /* Rows alternate: footage right, then left, then right again. */
          const flip = i % 2 === 1;
          const card = row.frame.kind === "card";
          return (
          <section
            key={row.id}
            id={row.id}
            className={cn(
              "grid items-center gap-10 md:gap-12 lg:gap-16",
              flip ? "md:grid-cols-[minmax(0,52%)_1fr]" : "md:grid-cols-[1fr_minmax(0,52%)]",
            )}
          >
            <div className={flip ? "md:order-2 lg:pl-4" : "lg:pr-4"}>
              <motion.div {...reveal()}>
                <Eyebrow>{row.label}</Eyebrow>
              </motion.div>
              <motion.h2
                {...reveal(0.05)}
                className="mt-6 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-medium leading-[1.04] tracking-tighter text-headline"
              >
                {row.title}
              </motion.h2>
              <motion.p
                {...reveal(0.1)}
                className="mt-6 max-w-[34rem] text-base leading-relaxed text-ink-soft md:text-[17px]"
              >
                {row.body}
              </motion.p>
              <motion.a
                {...reveal(0.2)}
                href={row.action.href}
                target={row.action.external ? "_blank" : undefined}
                rel={row.action.external ? "noopener noreferrer" : undefined}
                className={pill("ghost", "md", "mt-10")}
              >
                {row.action.label}
                <PillChip tone="ghost" />
              </motion.a>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{ duration: 1.2, ease: EASE_OUT_EXPO }}
              className={cn(
                "relative aspect-square w-full md:aspect-[16/10]",
                card && "overflow-hidden rounded-[22px] shadow-card ring-1 ring-black/[0.06] md:rounded-[28px]",
                flip && "md:order-1",
              )}
              style={
                row.frame.kind === "card"
                  ? { backgroundColor: row.frame.bg }
                  : {
                      filter: `url(#${KEY_WHITE})`,
                      maskImage: BLEND_MASK,
                      WebkitMaskImage: BLEND_MASK,
                      maskComposite: "intersect",
                      WebkitMaskComposite: "source-in",
                    }
              }
            >
              {row.once ? (
                <PlayOnceVideo src={row.video} focus={row.focus} />
              ) : (
                <LoopVideo src={row.video} focus={row.focus} />
              )}
            </motion.div>
          </section>
          );
        })}
      </div>
    </div>
  );
}
