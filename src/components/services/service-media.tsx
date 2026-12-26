"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";

import { PHONE, phoneCut } from "@/lib/clips";
import type { ServiceMedia as Media } from "@/lib/services";
import { AMBIENT_VIDEO } from "@/lib/site";
import { useAfterLoad } from "@/lib/use-after-load";
import { cn } from "@/lib/utils";

import s from "./service-media.module.css";

/** Half the page beside the copy; the whole width once they stack. */
const SIZES = "(min-width: 1700px) 740px, (min-width: 1024px) 46vw, 100vw";

/**
 * The picture at the top of a service's page, filling the card it is put in.
 * The still is there at once; anything that moves waits for the page.
 */
export function ServiceMedia({ media }: { media: Media }) {
  if (media.kind === "edit") return <Timeline stills={media.stills} />;

  return (
    <>
      <Clip video={media.video} poster={media.poster} focus={media.kind === "clip" ? media.focus : undefined} />
      {media.kind === "device" && (
        /* Rises from the foot of the card, cut by its edge, so the screen is
           large enough to read. */
        <span className={cn("absolute inset-x-0 top-[9%] flex justify-center", s.float)}>
          <Image
            src={media.device}
            alt={media.alt}
            width={872}
            height={1744}
            loading="eager"
            sizes="(min-width: 1024px) 24vw, 62vw"
            className="h-auto w-[62%] max-w-[22rem] drop-shadow-[0_40px_50px_rgb(46_16_101_/_0.35)] lg:w-[56%]"
          />
        </span>
      )}
    </>
  );
}

/** Asked only once the page has loaded, so never on the server. */
const savesData = () =>
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/**
 * A looping clip over its own first frame. Fetched only after the page has
 * loaded, never on a data-saving connection, and decoded only while it can
 * be seen. Reduced motion keeps the still.
 */
function Clip({ video, poster, focus }: { video: string; poster: string; focus?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const loaded = useAfterLoad();
  const moves = useReducedMotion() === false;
  const [playing, setPlaying] = useState(false);
  const show = loaded && moves && !savesData();

  useEffect(() => {
    const el = ref.current;
    if (!el || !show) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [show]);

  const position = focus ? { objectPosition: focus } : undefined;
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <Image src={poster} alt="" fill preload fetchPriority="high" sizes={SIZES} className="object-cover" style={position} />
      {show && (
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="auto"
          {...AMBIENT_VIDEO}
          onPlaying={() => setPlaying(true)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            playing ? "opacity-100" : "opacity-0",
          )}
          style={position}
        >
          <source src={phoneCut(video)} type="video/mp4" media={PHONE} />
          <source src={video} type="video/mp4" />
        </video>
      )}
    </span>
  );
}

/** How long each still holds, as a share of the whole cut. Uneven, as a real
    edit is; service-media.module.css cuts at the same points. */
const CUTS = [26, 14, 20, 12, 28];
/** The soundtrack's bars: a fixed pattern, so server and browser agree. */
const BARS = Array.from({ length: 96 }, (_, i) =>
  Math.round(18 + 82 * Math.abs(Math.sin(i * 0.53) * Math.cos(i * 0.19 + 0.6) * (0.55 + 0.45 * Math.sin(i * 1.7)))),
);

/**
 * An edit, playing: the site's own footage cut together on a timeline, the
 * picture changing as the playhead crosses each cut. CSS alone, and only
 * opacity and transforms, so it costs the page nothing.
 */
function Timeline({ stills }: { stills: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);

  /* Off screen it holds still. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      el.dataset.on = String(entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} aria-hidden="true" className={cn("absolute inset-0 overflow-hidden bg-night", s.edit)}>
      <span className={cn("absolute inset-0", s.push)}>
        {/* The first is the picture the page opens on; the others wait behind
            it, since their turn only comes seconds later. */}
        {stills.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            preload={i === 0}
            fetchPriority={i === 0 ? "high" : "low"}
            sizes={SIZES}
            className={cn("object-cover", s.cut)}
          />
        ))}
      </span>

      <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />

      <span className="absolute inset-x-3 bottom-3 block overflow-hidden rounded-[14px] bg-black/45 p-2 ring-1 ring-white/15 backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:rounded-[18px] sm:p-2.5">
        <span className="relative block">
          {/* ---- Picture track ---- */}
          <span className="flex h-10 gap-[3px] sm:h-14">
            {stills.map((src, i) => (
              <span
                key={src}
                className="relative h-full overflow-hidden rounded-[6px] ring-1 ring-inset ring-white/20 sm:rounded-[8px]"
                style={{ flex: CUTS[i] }}
              >
                <Image src={src} alt="" fill fetchPriority="low" sizes="200px" className="object-cover" />
              </span>
            ))}
          </span>
          {/* ---- Sound track ---- */}
          <span className="mt-1.5 flex h-5 items-center gap-[2px] rounded-[6px] bg-accent-soft/20 px-1.5 sm:h-7 sm:rounded-[8px]">
            {BARS.map((height, i) => (
              <span key={i} className="flex-1 rounded-full bg-white/70" style={{ height: `${height * 0.72}%` }} />
            ))}
          </span>
          {/* ---- Playhead ---- */}
          <span className={cn("absolute -inset-y-0.5 left-0 w-full", s.playhead)}>
            <span className="absolute inset-y-0 left-0 w-[2px] rounded-full bg-white shadow-[0_0_12px_rgb(255_255_255_/_0.9)]" />
            <span className="absolute -left-[4px] -top-0.5 size-2.5 rounded-full bg-white" />
          </span>
        </span>
      </span>
    </span>
  );
}
