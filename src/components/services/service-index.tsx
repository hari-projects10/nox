"use client";

import { type PointerEvent, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { EASE_OUT_EXPO } from "@/lib/site";
import { cn } from "@/lib/utils";

export type IndexEntry = { href: string; name: string; summary: string; image: string };

/** The preview trails the pointer a little, as if carried. */
const CARRY = { stiffness: 190, damping: 26, mass: 0.7 } as const;
/** How far it drifts sideways, and how close it comes to the summary, in px. */
const SWAY = 24;
const CLEAR = 24;

/**
 * The services as an index: one large line each, the whole line a link.
 *
 * With a mouse on a wide screen, the line under the pointer brings up a still
 * of that service. It rides up and down with the pointer in the gap between
 * the names and the summaries, so it never covers what is being read.
 * Everywhere else each line carries a small still of its own.
 */
export function ServiceIndex({ entries }: { entries: IndexEntry[] }) {
  const list = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const frame = useRef({ left: 0, top: 0, width: 1, room: 0, half: 0 });
  const [active, setActive] = useState(-1);
  const [shown, setShown] = useState(false);
  const reduce = useReducedMotion();
  const x = useSpring(0, CARRY);
  const y = useSpring(0, CARRY);

  const place = (event: PointerEvent, jump: boolean) => {
    const { left, top, width, room, half } = frame.current;
    const nextX = room - SWAY * (1 - (event.pageX - left) / width);
    const nextY = event.pageY - top - half;
    if (jump || reduce) {
      x.jump(nextX);
      y.jump(nextY);
    } else {
      x.set(nextX);
      y.set(nextY);
    }
  };

  /* Measured once on the way in: from then on the pointer's own position in
     the page is enough. */
  const enter = (event: PointerEvent) => {
    const summary = list.current?.querySelector("p");
    if (event.pointerType !== "mouse" || !list.current || !preview.current || !summary) return;
    const box = list.current.getBoundingClientRect();
    frame.current = {
      left: box.left + window.scrollX,
      top: box.top + window.scrollY,
      width: box.width,
      room: summary.getBoundingClientRect().left - box.left - preview.current.offsetWidth - CLEAR,
      half: preview.current.offsetHeight / 2,
    };
    place(event, true);
  };

  return (
    <div
      ref={list}
      onPointerEnter={enter}
      onPointerMove={(event) => event.pointerType === "mouse" && place(event, false)}
      onPointerLeave={() => setShown(false)}
      className="relative"
    >
      <ul className="group/list border-b border-black/10">
        {entries.map(({ href, name, summary, image }, i) => (
          <li key={href}>
            <a
              href={href}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse") return;
                setActive(i);
                setShown(true);
              }}
              className={cn(
                "group/row grid grid-cols-[1fr_auto] items-center gap-x-6 border-t border-black/10 py-7 outline-none",
                "transition-opacity duration-500 focus-visible:ring-2 focus-visible:ring-accent-soft/70",
                "lg:grid-cols-12 lg:gap-x-10 lg:py-8 lg:group-hover/list:opacity-45 lg:hover:opacity-100!",
              )}
            >
              <span className="min-w-0 lg:col-span-11 lg:grid lg:grid-cols-11 lg:items-center lg:gap-x-10">
                <h2 className="font-display text-[clamp(1.75rem,3.7vw,3.5rem)] font-medium leading-[1.04] tracking-tighter text-headline transition-transform duration-700 ease-out-expo lg:col-span-6 lg:motion-safe:group-hover/row:translate-x-4">
                  {name}
                </h2>
                <p className="mt-2.5 max-w-md text-base leading-relaxed text-ink-soft md:text-[17px] lg:col-span-5 lg:mt-0">
                  {summary}
                </p>
              </span>

              <span className="relative size-[72px] overflow-hidden rounded-[18px] bg-night ring-1 ring-black/[0.06] sm:size-24 lg:size-16 lg:justify-self-end xl:hidden">
                <Image src={image} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <span
                aria-hidden="true"
                className="hidden size-11 place-items-center justify-self-end rounded-full bg-white/70 text-headline ring-1 ring-inset ring-black/[0.08] transition-colors duration-300 group-hover/row:bg-headline group-hover/row:text-white xl:grid"
              >
                <ArrowUpRight
                  className="size-[18px] transition-transform duration-500 ease-out-expo group-hover/row:rotate-45"
                  strokeWidth={1.8}
                />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <motion.div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-10 hidden aspect-[3/2] w-[clamp(260px,20.5vw,380px)] overflow-hidden rounded-[22px] bg-night shadow-[0_40px_80px_-30px_rgb(46_16_101_/_0.55)] ring-1 ring-black/[0.06] xl:block"
        style={{ x, y }}
        initial={false}
        animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : 0.9 }}
        transition={{ duration: reduce ? 0 : 0.5, ease: EASE_OUT_EXPO }}
      >
        {entries.map(({ image, href }, i) => (
          <Image
            key={href}
            src={image}
            alt=""
            fill
            sizes="380px"
            className={cn(
              "object-cover transition-[opacity,transform] duration-500 ease-out-expo",
              i === active ? "scale-100 opacity-100" : "scale-110 opacity-0",
            )}
          />
        ))}
      </motion.div>
    </div>
  );
}
