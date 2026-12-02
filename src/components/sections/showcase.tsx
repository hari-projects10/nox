"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { AMBIENT_VIDEO, EASE_OUT_EXPO } from "@/lib/site";
import { cn } from "@/lib/utils";

type Row = {
  id: string;
  title: string;
  body: string;
  action: { label: string; href: string; external?: boolean };
  video: string;
  /** Where the footage is cropped into the square card. */
  focus: string;
  /** Matched to the footage, so the card never flashes a different colour. */
  cardBg: string;
  /** Play through once and hold the last frame, instead of looping. */
  once?: boolean;
};

const ROWS: Row[] = [
  {
    id: "aim",
    title: "Technology with a human touch",
    body: "AI, software and digital products that listen, adapt and get the job done. Natural for your customers, dependable for your team.",
    action: { label: "Meet the studio", href: "/about" },
    video: "/videos/hand.mp4",
    focus: "50% 30%",
    cardBg: "#f8f7f8",
    once: true,
  },
  {
    id: "focus",
    title: "From scattered to focused",
    body: "We bring your tools, data and ideas into one clear plan and one connected system, built with precision and handed over ready to work.",
    action: { label: "See our products", href: "/products" },
    video: "/videos/lens.mp4",
    focus: "56% 50%",
    cardBg: "#05090f",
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
      src={near ? src : undefined}
      muted
      loop
      playsInline
      preload={near ? "auto" : "none"}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: focus }}
    />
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

/** Two short statements, each beside its footage in a rounded card. */
export function Showcase() {
  return (
    <div className="px-4 py-12 sm:px-6 md:px-12 md:py-16">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-12 md:gap-14">
        {ROWS.map((row, i) => {
          /* Rows alternate: footage right, then left, then right again. */
          const flip = i % 2 === 1;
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
              <motion.h2
                {...reveal()}
                className="font-display text-[clamp(2rem,3.4vw,2.75rem)] font-normal leading-[1.1] tracking-tight text-headline"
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
                className="mt-12 inline-flex items-center rounded-full bg-black/[0.035] px-6 py-3 text-[15px] text-headline ring-1 ring-black/[0.07] transition-colors duration-300 hover:bg-black/[0.07]"
              >
                {row.action.label}
              </motion.a>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{ duration: 1.2, ease: EASE_OUT_EXPO }}
              className={cn(
                "relative aspect-square w-full overflow-hidden rounded-[28px] md:aspect-[16/10] md:rounded-[28px]",
                flip && "md:order-1",
                "ring-1 ring-black/[0.06]",
              )}
              style={{ backgroundColor: row.cardBg }}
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
