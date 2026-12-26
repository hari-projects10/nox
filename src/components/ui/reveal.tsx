"use client";

import { type CSSProperties, type ElementType, type ReactNode, useEffect, useRef } from "react";

/**
 * Rises into place the first time it is scrolled to.
 *
 * The server sends it visible. Only once the page is running, and only while
 * it is still below the fold, is it held back for its entrance. So the text
 * is there without scripts, for a reader or a crawler, and nothing already on
 * screen ever blinks. The movement itself is CSS (globals.css, "Reveal").
 */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  className,
  id,
}: {
  children: ReactNode;
  as?: ElementType;
  /** Seconds, for things that arrive one after another. */
  delay?: number;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let armed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!armed) {
          armed = true;
          if (entry.boundingClientRect.top < window.innerHeight) observer.disconnect();
          else el.dataset.reveal = "wait";
        } else if (entry.isIntersecting) {
          el.dataset.reveal = "in";
          observer.disconnect();
        }
      },
      /* Open-ended above, so a fast flick that carries it straight past the
         screen between two frames still counts as reaching it. */
      { rootMargin: "100000px 0px -120px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} className={className} style={{ "--delay": `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}
