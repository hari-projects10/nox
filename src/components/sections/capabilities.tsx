"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { ChevronRight } from "lucide-react";

import { PHONE, phoneCut } from "@/lib/clips";
import { AMBIENT_VIDEO, EASE_OUT_EXPO } from "@/lib/site";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Static data                                                       */
/* ------------------------------------------------------------------ */

type Capability = {
  id: string;
  /** The service behind it, by its plain name, and that service's page. */
  service: string;
  href: string;
  heading: string;
  content: string;
  video_keyword: string;
  /** Local clip, sourced against video_keyword. */
  video: string;
  /** The clip's opening frame, held until the clip can draw its own. */
  poster: string;
};

const capabilities: Capability[] = [
  {
    id: "ai-systems",
    service: "AI systems",
    href: "/services/ai-systems",
    heading: "Foundational AI",
    content:
      "Custom intelligence models trained on your proprietary data. We build the neural infrastructure that powers proactive decision-making and predictive analytics.",
    video_keyword: "abstract-neural-network-white",
    video: "/videos/ai%20systems.mp4",
    poster: "/images/services/ai-systems.webp",
  },
  {
    id: "agents",
    service: "AI agents",
    href: "/services/ai-agents",
    heading: "Autonomous Agents",
    content:
      "Reasoning engines that execute complex workflows. Moving beyond reactive chatbots to intelligent systems that act, adapt, and operate independently.",
    video_keyword: "kinetic-particles-bright",
    video: "/videos/agents.mp4",
    poster: "/images/services/agents.webp",
  },
  {
    id: "ai-web",
    service: "websites",
    href: "/services/websites",
    heading: "Cognitive Interfaces",
    content:
      "Web architectures that adapt in real-time. We bridge Large Language Models with hyper-reactive frontends to create context-aware, highly personalized user experiences.",
    video_keyword: "clean-code-projection",
    video: "/videos/ai%20web.mp4",
    poster: "/images/services/ai-web.webp",
  },
  {
    id: "enterprise",
    service: "software",
    href: "/services/software",
    heading: "Enterprise Infrastructure",
    content:
      "High-concurrency systems built for global scale. Secure, modular architectures engineered for zero downtime and seamless third-party integration.",
    video_keyword: "server-rack-minimal-white",
    video: "/videos/enterprise.mp4",
    poster: "/images/services/enterprise.webp",
  },
  {
    id: "mobile",
    service: "mobile apps",
    href: "/services/mobile-apps",
    heading: "Native Ecosystems",
    content:
      "High-performance mobile environments. Fluid interactions and edge-computed features delivered natively to iOS and Android with zero latency.",
    video_keyword: "glass-mobile-wireframe",
    video: "/videos/mobile.mp4",
    poster: "/images/services/mobile.webp",
  },
];

/** Asks the stage to cut to one capability, e.g. from the hero's index. */
const SHOW_SERVICE = "gatveon:show-service";

export function showService(id: string | null) {
  if (id) window.dispatchEvent(new CustomEvent(SHOW_SERVICE, { detail: id }));
}

/**
 * Keeps the clips on the GPU's ordinary compositing path. Playing alone,
 * the first clip is otherwise handed to the display hardware as a video
 * overlay, and on some drivers (AMD here) it flickers as Chrome moves it
 * on and off that plane. Any mask rules a layer out of overlays, as the
 * hero's fade does for its clip; this one is fully opaque, so nothing on
 * screen changes.
 */
const NO_OVERLAY = "linear-gradient(#000, #000)";

/** How long each capability holds the stage, in seconds. */
const SLIDE_DURATION = 4;

/** The wipe between clips. */
const WIPE_DURATION = 1.2;
const WIPE_EASE = [0.76, 0, 0.24, 1] as const;

/** First sentence becomes the headline's tagline; the rest is the caption. */
function splitContent(content: string) {
  const end = content.indexOf(". ") + 1;
  return { lead: content.slice(0, end), body: content.slice(end).trim() };
}

/* ------------------------------------------------------------------ */
/*  Section                                                           */
/* ------------------------------------------------------------------ */

export function Capabilities() {
  const [{ activeIndex, previousIndex }, setSlide] = useState({
    activeIndex: 0,
    previousIndex: -1,
  });
  const prefersReducedMotion = useReducedMotion();
  const motionOff = Boolean(prefersReducedMotion);

  const stage = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const isInView = useInView(stage, { amount: 0.2 });

  /* The clips are below the fold, so they wait before claiming bandwidth:
     until the stage starts coming into view. The stage sits just below the
     hero, so "within a screen of it" was true at once and the clips raced
     the page itself. Each clip's opening frame is painted meanwhile, so the
     stage is never empty while a clip buffers.
     On a connection that is plainly fast, the first clip also buffers once
     the page has loaded and gone quiet, so it is already moving when the
     visitor arrives. Nowhere else: on a phone network that was megabytes
     spent on a clip the visitor may never scroll to. */
  const near = useInView(stage, { once: true, margin: "0px 0px -5% 0px" });
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
      }
    ).connection;
    const fast =
      connection !== undefined &&
      !connection.saveData &&
      connection.effectiveType === "4g" &&
      (connection.downlink ?? 0) >= 5;
    if (!fast) return;
    let timer = 0;
    const arm = () => {
      timer = window.setTimeout(() => setSettled(true), 3000);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.removeEventListener("load", arm);
      window.clearTimeout(timer);
    };
  }, []);
  const warm = near || settled;

  /* Clips that have drawn a frame of their own. Until then their opening
     frame shows as a plain image beneath them: a video's poster attribute
     is not reliably painted by WebKit (every iPhone browser) before the
     clip has data, which showed as a black stage. */
  const [playing, setPlaying] = useState<boolean[]>(() => capabilities.map(() => false));
  const markPlaying = (i: number) =>
    setPlaying((prev) => (prev[i] ? prev : prev.map((value, j) => value || j === i)));

  const active = capabilities[activeIndex];
  const { lead, body } = splitContent(active.content);

  /* A slide the visitor asked for holds twice as long before moving on. */
  const [picked, setPicked] = useState(false);

  /* Cut to a requested capability. It lands while the page is still
     scrolling down, so the stage arrives already showing it. */
  useEffect(() => {
    const onShow = (event: Event) => {
      const index = capabilities.findIndex(
        (item) => item.id === (event as CustomEvent<string>).detail,
      );
      if (index < 0) return;
      setPicked(true);
      setSlide(({ activeIndex: i }) =>
        i === index ? { activeIndex: i, previousIndex: -1 } : { activeIndex: index, previousIndex: i },
      );
    };
    window.addEventListener(SHOW_SERVICE, onShow);
    return () => window.removeEventListener(SHOW_SERVICE, onShow);
  }, []);

  /* Advance after a fixed hold. Paused while off-screen. */
  useEffect(() => {
    if (!isInView) return;
    const timer = window.setTimeout(
      () => {
        setPicked(false);
        setSlide(({ activeIndex: i }) => ({
          activeIndex: (i + 1) % capabilities.length,
          previousIndex: i,
        }));
      },
      SLIDE_DURATION * (picked ? 2 : 1) * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [activeIndex, isInView, picked]);

  /* The slide whose clip was last started. Coming back to the section on
     the same slide resumes its clip instead of seeking it back to the
     start: a visible jump, and a blank frame while the seek lands. */
  const started = useRef(-1);

  /* Decode at most two clips, and only during a wipe: the incoming one
     starts from its first frame, the outgoing one stops once covered.
     Nothing decodes while the section is off-screen. */
  useEffect(() => {
    const all = videos.current;
    const incoming = all[activeIndex];
    if (!isInView) {
      all.forEach((video) => video?.pause());
      return;
    }
    if (incoming && incoming.paused) {
      if (started.current !== activeIndex) {
        started.current = activeIndex;
        /* Only a clip that has moved needs the seek: one to where it
           already stands still blanks it until the seek lands. */
        if (incoming.currentTime > 0) incoming.currentTime = 0;
      }
      if (!motionOff) incoming.play().catch(() => {});
    }
    const settle = window.setTimeout(() => {
      all.forEach((video, i) => {
        if (video && i !== activeIndex) video.pause();
      });
    }, WIPE_DURATION * 1000 + 100);
    return () => window.clearTimeout(settle);
  }, [activeIndex, isInView, motionOff]);

  return (
    <section id="services" className="relative">
      {/* ---- Section label ---- */}
      {/* Same container as the stage, so the label lines up with it */}
      <header className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 pb-6 pt-10 md:px-12 md:pb-8 md:pt-12">
        {/* The section's heading, so each capability's (level 3) sits under
            it. Inline, so it sets exactly as the plain label did. */}
        <h2 className="inline text-[11px] font-medium uppercase tracking-[0.25em] text-headline">
          Services
        </h2>
        {/* The stage shows one capability at a time, and only that one is
            in its markup. This is all five, still: for a screen reader,
            which would otherwise meet text that changes every few seconds,
            and for a search engine or an AI assistant, which reads the page
            without running it. The stage's own copy is hidden from both.
            Laid out just after the first paint (globals.css). */}
        <ul className="later sr-only">
          {capabilities.map((item) => (
            <li key={item.id}>
              <h3>{item.heading}</h3>
              <p>{item.content}</p>
            </li>
          ))}
        </ul>
      </header>

      {/* ---- Full-screen stage ---- */}
      <div
        ref={stage}
        id="services-stage"
        role="region"
        aria-label="Capabilities"
        /* Tells the transparent header to invert while it is under the bar. */
        data-nav-dark=""
        className="relative isolate h-svh min-h-[640px] overflow-hidden bg-[#06070a] text-white"
      >
        {/* Video: every clip stays mounted (no re-fetch or decoder spin-up
            on change). The incoming clip wipes in from the right using a
            translate / counter-translate pair — transform only, so the
            wipe runs on the compositor instead of repainting each frame. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 isolate overflow-hidden"
          style={{ maskImage: NO_OVERLAY, WebkitMaskImage: NO_OVERLAY }}
        >
          {capabilities.map((item, i) => {
            const role =
              i === activeIndex ? "active" : i === previousIndex ? "previous" : "idle";
            const wipe = {
              duration: motionOff || role === "idle" ? 0 : WIPE_DURATION,
              ease: WIPE_EASE,
            };
            return (
              <motion.div
                key={item.id}
                className="absolute inset-0 overflow-hidden will-change-transform"
                style={{ zIndex: role === "active" ? 2 : role === "previous" ? 1 : 0 }}
                initial={false}
                animate={{ x: role === "idle" ? "100%" : "0%" }}
                transition={wipe}
              >
                <motion.div
                  className="absolute inset-0 will-change-transform"
                  initial={false}
                  animate={{
                    x:
                      role === "idle"
                        ? "-100%"
                        : role === "previous" && !motionOff
                          ? "-18%"
                          : "0%",
                  }}
                  transition={wipe}
                >
                  {/* The clip's opening frame, painted at once. The first is
                      fetched with the page; the rest once the stage is near. */}
                  {(i === 0 || warm) && (
                    // eslint-disable-next-line @next/next/no-img-element -- a frame matched to the clip's own pixels, not a responsive image
                    <img
                      src={item.poster}
                      alt=""
                      decoding="async"
                      fetchPriority={i === 0 ? "auto" : "low"}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <video
                    ref={(el) => {
                      videos.current[i] = el;
                    }}
                    muted
                    loop
                    playsInline
                    {...AMBIENT_VIDEO}
                    /* Buffer the showing clip and the one queued next only
                       (ahead of time, the showing one alone); the rest fetch
                       nothing, not even metadata, until their turn, while
                       their opening frame stands in. */
                    preload={
                      i === activeIndex
                        ? warm
                          ? "auto"
                          : "none"
                        : near && i === (activeIndex + 1) % capabilities.length
                          ? "auto"
                          : "none"
                    }
                    onPlaying={() => markPlaying(i)}
                    /* Over its opening frame until it is really moving, so the
                       hand-over from still to motion cannot be seen. */
                    className={cn(
                      "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
                      playing[i] ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <source src={phoneCut(item.video)} type="video/mp4" media={PHONE} />
                    <source src={item.video} type="video/mp4" />
                  </video>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Scrims: overall dim, plus weight behind the headline and the base */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[#05060a]/50" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,6,10,0.7)_0%,rgba(5,6,10,0.2)_55%,transparent_100%),linear-gradient(0deg,rgba(5,6,10,0.75)_0%,transparent_32%)]"
        />

        <div className="relative mx-auto h-full w-full max-w-[1600px] px-4 sm:px-6 md:px-12">
          <div className="relative h-full">
            {/* Architectural hairlines */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {[0, 1 / 6, 1 / 2, 5 / 6, 1].map((at, i) => (
                <span
                  key={at}
                  className={cn(
                    "absolute inset-y-0 w-px bg-white/[0.12]",
                    (i === 1 || i === 3) && "hidden md:block",
                  )}
                  style={{ left: `${at * 100}%` }}
                />
              ))}
            </div>

            {/* Headline */}
            <div className="absolute inset-x-0 top-1/2 max-h-full -translate-y-1/2 overflow-y-auto py-4 md:overflow-visible md:py-0">
              {/* Told in full, once, by the list above the stage. */}
              <div aria-hidden="true" data-nosnippet="">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={active.id} className="font-serif font-normal">
                    {[`${active.heading}:`, lead].map((line, i) => (
                      <span
                        key={line}
                        className={cn(
                          "block overflow-hidden pb-[0.1em]",
                          i === 0
                            ? /* Heading: one fixed size (7xl scale), kept to one line from md up */
                              "text-[clamp(2.25rem,4.6vw,4.5rem)] leading-[1.05] tracking-[-0.01em] md:whitespace-nowrap"
                            : /* Tagline: two steps down the scale (5xl) */
                              "mt-3 max-w-[28ch] text-[clamp(1.5rem,2.9vw,3rem)] leading-[1.15] text-white/85 md:mt-4",
                        )}
                      >
                        <motion.span
                          className="block"
                          initial={{ y: "110%" }}
                          animate={{ y: 0 }}
                          exit={{
                            y: "-110%",
                            transition: { duration: motionOff ? 0 : 0.5, ease: [0.7, 0, 0.84, 0] },
                          }}
                          transition={{
                            duration: motionOff ? 0 : 1,
                            delay: motionOff ? 0 : 0.35 + i * 0.1,
                            ease: EASE_OUT_EXPO,
                          }}
                        >
                          {line}
                        </motion.span>
                      </span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Phones: caption joins the flow instead of floating */}
              <p
                aria-hidden="true"
                className="mt-6 max-w-sm border-l-[3px] border-white pl-4 text-sm leading-relaxed text-white/80 md:hidden"
              >
                {body}
              </p>

              {/* Discover: opens the showing service's page. One grid column
                  wide on desktop, never so narrow (tablets) that the label
                  runs into the arrow */}
              <a
                href={active.href}
                aria-label={`Discover ${active.service}`}
                className="group mt-8 flex h-11 w-full max-w-[15rem] items-stretch bg-[#111317]/95 md:mt-10 md:w-[max(calc(100%/6+1px),12.5rem)] md:max-w-none"
              >
                <span className="flex flex-1 items-center border-l-[3px] border-white pl-5 text-[15px] tracking-wide">
                  Discover
                </span>
                <span className="flex w-11 items-center justify-center bg-white text-black">
                  <ChevronRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5" />
                </span>
              </a>
            </div>

            {/* Caption: rest of the copy, in the last grid column */}
            <div
              aria-hidden="true"
              data-nosnippet=""
              className="absolute bottom-[16%] right-0 hidden w-[calc(100%/6)] min-w-[17rem] md:block"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={active.id}
                  className="border-l-[3px] border-white bg-[#111317]/90 px-4 py-3 text-[13px] leading-relaxed text-white/85"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.8, delay: motionOff ? 0 : 0.6, ease: EASE_OUT_EXPO },
                  }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.35 } }}
                >
                  {body}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
