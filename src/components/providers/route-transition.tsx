"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useLenis } from "lenis/react";

import { EASE_IN_OUT_QUINT, EASE_OUT_EXPO, site } from "@/lib/site";

/** Sweep in, then fetch; sweep out once the new route has committed. Kept
    short: the curtain is a transition, not a loading screen, and the next
    page is usually already in memory (see the warm-up below). */
const COVER = 0.42;
const UNCOVER = 0.6;

/** Let the incoming route paint before uncovering it. */
const SETTLE_MS = 60;

/** Every page the bar links to, fetched ahead once the current one is idle. */
const ROUTES = ["/", ...site.nav.map((item) => item.href).filter((href) => href.startsWith("/"))];

/**
 * Route curtain.
 *
 * Next's App Router swaps server-rendered children without waiting for exit
 * animations, so rather than fight it this drives the sequence directly:
 * intercept the click, sweep the panel up over the viewport, navigate, then
 * sweep it off the top once the new pathname commits.
 *
 * Renders the panel as its own last child so it sits above the navbar and
 * page surface instead of being trapped inside their stacking contexts.
 */
export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();

  /* Driven as a plain number (percent of viewport) rather than a "100%"
     string: animating the string value left the panel parked at ~100% even
     though the animation reported complete. */
  const progress = useMotionValue(100);
  const y = useTransform(progress, (value) => `${value}%`);

  /* Block clicks through the panel only while it is actually covering. */
  const pointerEvents = useTransform(progress, (value) =>
    value < 99 ? "auto" : "none",
  );

  const isCovering = useRef(false);
  const pendingPath = useRef<string | null>(null);

  /* ---------- Warm the other pages ----------
     Hover prefetching never fires on a phone, where a tap is the first
     sign of intent, so the next page used to load only after the tap,
     behind the curtain. The site has three pages: once this one has
     loaded and gone quiet, fetch the other two, unless the visitor has
     asked to save data or is on a very slow connection. */
  useEffect(() => {
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    if (connection?.saveData || /2g/.test(connection?.effectiveType ?? "")) return;

    let idle = 0;
    let soon = 0;
    const warm = () => {
      for (const route of ROUTES) if (route !== window.location.pathname) router.prefetch(route);
    };
    const hasIdle = typeof window.requestIdleCallback === "function";
    const schedule = () => {
      if (hasIdle) idle = window.requestIdleCallback(warm, { timeout: 4000 });
      else soon = window.setTimeout(warm, 1500);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(soon);
    };
  }, [router]);

  /* ---------- Uncover after the new route lands ---------- */
  useEffect(() => {
    if (!isCovering.current) return;
    if (pendingPath.current && pendingPath.current !== pathname) return;

    isCovering.current = false;
    pendingPath.current = null;

    // Start the new page at the top while it is still hidden.
    lenis?.scrollTo(0, { immediate: true });

    const timer = setTimeout(() => {
      animate(progress, -100, {
        duration: UNCOVER,
        ease: EASE_OUT_EXPO,
      }).then(() => {
        // Park it back below the fold, ready for the next navigation.
        progress.set(100);
      });
    }, SETTLE_MS);

    return () => clearTimeout(timer);
  }, [pathname, lenis, progress]);

  /* ---------- Intercept internal links ---------- */
  useEffect(() => {
    const prefetched = new Set<string>();

    function resolve(anchor: HTMLAnchorElement) {
      if (anchor.target && anchor.target !== "_self") return null;
      if (anchor.hasAttribute("download")) return null;
      if (!anchor.getAttribute("href")) return null;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return null;
      // Same-page anchors stay with Lenis' smooth scrolling.
      if (url.pathname === window.location.pathname) return null;
      return url;
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;

      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) return;

      const url = resolve(anchor as HTMLAnchorElement);
      if (!url) return;

      event.preventDefault();
      if (isCovering.current) return;

      isCovering.current = true;
      pendingPath.current = url.pathname;

      animate(progress, 0, {
        duration: COVER,
        ease: EASE_IN_OUT_QUINT,
      }).then(() => {
        router.push(`${url.pathname}${url.search}${url.hash}`);
      });
    }

    /* Warm the route on hover so the curtain is not waiting on the network. */
    function onOver(event: PointerEvent) {
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) return;
      const url = resolve(anchor as HTMLAnchorElement);
      if (!url || prefetched.has(url.pathname)) return;
      prefetched.add(url.pathname);
      router.prefetch(url.pathname);
    }

    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", onOver);
    };
  }, [router, progress]);

  return (
    <>
      {children}

      <motion.div
        aria-hidden
        style={{ y, pointerEvents }}
        className="fixed inset-0 z-[900] bg-white"
      />
    </>
  );
}

/**
 * Where an element sits in the document's layout. Transforms are ignored on
 * purpose: the incoming page is still mid-rise when it lands, and its
 * painted position would leave the section short of the top by that much.
 */
function layoutTop(element: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

/**
 * Lands on the section a link from another page asked for (`/#work`).
 *
 * The incoming page only mounts once the outgoing one has left, so neither
 * the router nor the curtain can find the section when the route commits;
 * this runs as the page itself mounts, with the section in the document.
 */
function HashLanding() {
  const lenis = useLenis();

  useEffect(() => {
    /* Read raw, not decoded: the section ids are plain words, and decoding
       a mangled hash throws, which would take the page down with it. */
    const id = window.location.hash.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    const top = layoutTop(target);
    if (lenis) {
      /* The page under Lenis just changed height; measure before moving. */
      lenis.resize();
      lenis.scrollTo(top, { immediate: true, force: true });
    } else {
      window.scrollTo(0, top);
    }
  }, [lenis]);

  return null;
}

/**
 * Slide-in for the page body itself, keyed on the pathname. The outgoing
 * page leaves at once: the curtain already hides the swap, and an exit
 * animation under it only held the incoming page back.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0 } }}
        transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      >
        <HashLanding />
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
