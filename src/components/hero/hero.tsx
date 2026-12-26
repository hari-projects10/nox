"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

import { showService } from "@/components/sections/capabilities";
import { SplitText } from "@/components/ui/split-text";
import { AMBIENT_VIDEO, site } from "@/lib/site";
import { useAfterLoad } from "@/lib/use-after-load";

/** Background loop, served from public/videos: a lighter cut for phones.
    Encoded from video-originals/128648-741747833.mp4. */
const HERO_VIDEO = "/videos/hero-1280.mp4";
const HERO_VIDEO_PHONE = "/videos/hero-854.mp4";
/** The clip's first frame, painted at once while the clip buffers. */
const HERO_POSTER = "/images/hero-poster.webp";
const HERO_POSTER_PHONE = "/images/hero-poster-sm.webp";
const PHONE = "(max-width: 767px)";

/** Entrance delays (s): pure CSS, so the copy rises with the first paint
    instead of waiting for the page's JavaScript to load and start it. */
const at = (delay: number, extra?: CSSProperties) => ({ "--delay": `${delay}s`, ...extra }) as CSSProperties;

/** Solid through the copy, dissolving over the lower third. */
const VIDEO_MASK =
  "linear-gradient(to bottom, #000 0%, #000 58%, rgba(0,0,0,0.55) 80%, transparent 100%)";

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);

  /* The clip is attached once the page has loaded. Its first frame is the
     poster, already on screen, so nothing visible waits for it; meanwhile
     the page's code and fonts get the connection and the processor to
     themselves. Reduced motion keeps the poster and never fetches the clip. */
  const clip = useAfterLoad() && prefersReducedMotion === false;

  /* Held transparent until it is actually moving, so the hero never
     flashes a black box while the file buffers, and never shows a stopped
     frame when the browser refuses autoplay (low-power modes do), which is
     when a native play button is drawn over it. The poster carries the
     hero until then. */
  useEffect(() => {
    const element = video.current;
    if (!element || !clip) return;
    const reveal = () => {
      element.style.opacity = "1";
    };
    element.addEventListener("playing", reveal);
    return () => element.removeEventListener("playing", reveal);
  }, [clip]);

  /* Play only while on screen, so the hero stops decoding once the
     capabilities slideshow takes over. */
  useEffect(() => {
    const element = video.current;
    if (!element || !clip) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => {});
      else element.pause();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [clip]);

  return (
    <section
      id="top"
      className="relative flex h-svh min-h-[620px] items-center justify-center overflow-hidden px-6"
    >
      {/* ---- Background video ----
          Fade the footage itself to transparent at the base, rather than
          painting a solid fade over it: the aurora behind then continues
          straight into the next section with no seam, and the darker bands
          at the bottom of the clip clear the scroll cue. The clip's first
          frame shows at once (a few KB), so the hero is never empty while
          the clip buffers; the clip fades in over it once it is playing. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ maskImage: VIDEO_MASK, WebkitMaskImage: VIDEO_MASK }}
      >
        <picture>
          <source media={PHONE} srcSet={HERO_POSTER_PHONE} />
          <img
            src={HERO_POSTER}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <video
          ref={video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          {...AMBIENT_VIDEO}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000"
          style={{ opacity: 0 }}
        >
          {clip && <source src={HERO_VIDEO_PHONE} type="video/mp4" media={PHONE} />}
          {clip && <source src={HERO_VIDEO} type="video/mp4" />}
        </video>
      </div>

      {/* Legibility scrim: lifts the copy off the background without a visible edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(52%_26%_at_50%_47%,rgb(249_249_249_/_0.46)_0%,rgb(249_249_249_/_0.14)_60%,transparent_100%)]"
      />

      <div className="relative flex w-full max-w-6xl flex-col items-center text-center">
        <h1
          aria-label={site.hero.headline}
          className="font-display text-[clamp(2.6rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tighter text-headline"
        >
          <SplitText text={site.hero.headline} delay={0} stagger={0.014} duration={0.95} auto />
        </h1>

        <p
          className="hero-in mt-8 max-w-xl text-[15px] leading-relaxed text-ink-soft md:text-base"
          style={at(0.22)}
        >
          {site.hero.subheadline}
        </p>

        {/* What we build, in plain words, set as a quiet index line under a
            hairline rule: one glance answers "what do they do?" without
            pulling focus from the headline. */}
        <div className="mt-12 flex w-full max-w-5xl flex-col items-center gap-5">
          <span
            aria-hidden="true"
            className="hero-rule h-px w-24 bg-gradient-to-r from-transparent via-accent-soft/70 to-transparent"
            style={at(0.32)}
          />
          {/* Phones and tablets: one endless line instead of a ragged wrap.
              Two copies of the list run back to back, so the loop has no seam. */}
          <div
            className="hero-in hero-ticker -mx-6 w-[calc(100%+3rem)] overflow-hidden lg:hidden"
            style={at(0.38, { "--rise": "0px" } as CSSProperties)}
          >
            <div className="hero-ticker-track flex w-max">
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  aria-label={copy === 0 ? "What we build" : undefined}
                  aria-hidden={copy === 1 || undefined}
                  className="flex shrink-0 items-center text-[11px] font-medium uppercase tracking-[0.2em] text-ink-soft"
                >
                  {site.hero.offer.map(({ label, slide, href }) => (
                    <li key={label} className="flex items-center">
                      <a
                        href={slide ? "#services" : href}
                        onClick={() => showService(slide)}
                        tabIndex={copy === 1 ? -1 : undefined}
                        className="py-1"
                      >
                        {label}
                      </a>
                      <span aria-hidden="true" className="mx-4 h-[3px] w-[3px] rounded-full bg-accent-soft/60" />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>

          {/* Laptops and up: the full index fits on a single line. */}
          <ul
            aria-label="What we build"
            className="hidden items-center justify-center text-xs font-medium uppercase tracking-[0.2em] text-ink-soft lg:flex"
          >
            {site.hero.offer.map(({ label, slide, href }, i) => (
              <li
                key={label}
                className="hero-in flex items-center"
                style={at(0.38 + i * 0.04, { "--rise": "8px" } as CSSProperties)}
              >
                {i > 0 && (
                  <span aria-hidden="true" className="mx-4 h-[3px] w-[3px] rounded-full bg-accent-soft/60" />
                )}
                <a
                  href={slide ? "#services" : href}
                  onClick={() => showService(slide)}
                  className="relative py-1 transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-gradient-to-r after:from-accent-from after:to-accent-to after:transition-transform after:duration-500 hover:text-ink hover:after:scale-x-100"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

    </section>
  );
}
