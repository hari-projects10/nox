"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

import { Logo } from "@/components/layout/logo";
import { AMBIENT_VIDEO } from "@/lib/site";
import { useAfterLoad } from "@/lib/use-after-load";
import { cn } from "@/lib/utils";

import styles from "./about.module.css";

/* Gold strands from the top corners, blue from the bottom, meeting at a
   white-hot point in the centre. The poster is its own first frame, so
   nothing flashes before playback. Served from here, compressed from the
   36 MB master (video-originals/about-hero.mp4), with a lighter cut for
   phones. */
const VIDEO = "/videos/about-1280.mp4";
const VIDEO_PHONE = "/videos/about-854.mp4";
const POSTER = "/images/about/hero-poster.webp";
const POSTER_PHONE = "/images/about/hero-poster-sm.webp";
const PHONE = "(max-width: 767px)";

const FEATURES = [
  "Strategy first",
  "End-to-end delivery",
  "AI at the core",
  "Built to last",
];

/** Longest the entrance can run (last delay + duration), plus margin. */
const ENTRANCE_MS = 4000;

export function AboutHero() {
  const video = useRef<HTMLVideoElement>(null);
  const last = useRef<HTMLSpanElement>(null);
  const [entered, setEntered] = useState(false);

  /* The artwork is painted at once as its first frame, a plain image; the
     loop is attached over it once the page has loaded, so the page's own
     code and fonts are not queued behind a video. Reduced motion keeps the
     still, the frame the loop was built from, and never fetches the clip. */
  const loaded = useAfterLoad();
  const reduce = useReducedMotion();
  const clip = loaded && reduce === false;

  useEffect(() => {
    const v = video.current;
    if (!v || !clip) return;
    /* Over the still only once it is really moving, so the hand-over
       cannot be seen. */
    const reveal = () => {
      v.style.opacity = "1";
    };
    v.addEventListener("playing", reveal);
    v.play()?.catch(() => {});
    return () => {
      v.removeEventListener("playing", reveal);
      v.pause();
    };
  }, [clip]);

  /* The entrance is pure CSS; this only retires it once the last tween
     has ended, so a later breakpoint change can never replay it. */
  useEffect(() => {
    const el = last.current;
    if (!el) return;

    const done = () => {
      clearTimeout(timer);
      el.removeEventListener("animationend", done);
      setEntered(true);
    };
    const timer = setTimeout(done, ENTRANCE_MS);
    el.addEventListener("animationend", done);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("animationend", done);
    };
  }, []);

  return (
    <section
      id="top"
      /* Tells the transparent header to invert while it is under the bar. */
      data-nav-dark=""
      className={cn(styles.hero, entered && styles.entered)}
    >
      <picture>
        <source media={PHONE} srcSet={POSTER_PHONE} />
        {/* The clip's own first frame, matched to its pixels. */}
        <img
          className={styles.art}
          src={POSTER}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <video
        ref={video}
        className={cn(styles.art, styles.clip)}
        aria-hidden="true"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        {...AMBIENT_VIDEO}
        style={{ opacity: 0 }}
      >
        {clip && <source src={VIDEO_PHONE} type="video/mp4" media={PHONE} />}
        {clip && <source src={VIDEO} type="video/mp4" />}
      </video>
      <div className={styles.veil} aria-hidden="true" />

      <div className={styles.main}>
        <p className={styles.eyebrow}>About us</p>

        <span className={cn("group/logo", styles.logoWrap)}>
          <Logo className={styles.logo} />
        </span>

        <h1 className={styles.title}>
          <span>We build what moves your business.</span>{" "}
          <span>Right on time, right on target.</span>
        </h1>

        <p className={styles.sub}>
          <span>A team of designers and engineers</span>{" "}
          <span>turning bold ideas into products people love.</span>
        </p>

        <a className={styles.glass} href="#contact">
          <span>Start a project</span>
          <svg className={styles.arrow} viewBox="0 0 16 11" aria-hidden="true">
            <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
          </svg>
        </a>

        <ul className={styles.feats}>
          {FEATURES.map((label) => (
            <li key={label}>
              <svg className={styles.chev} viewBox="0 0 11 20" aria-hidden="true">
                <path d="M1.15 1.15 L9.6 10 L1.15 18.85" />
              </svg>
              <span>{label}</span>
            </li>
          ))}
        </ul>

        <span className={styles.rule} aria-hidden="true" />
      </div>

      <p className={styles.foot}>
        <span>Design, engineering and AI under one roof.</span>
        <span ref={last}>Since 2026</span>
      </p>
    </section>
  );
}
