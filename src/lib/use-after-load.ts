import { useEffect, useState } from "react";

/**
 * True once the page has loaded and the browser has had an idle moment.
 *
 * The cue for work nobody is waiting on, such as an ambient clip playing
 * over its own first frame: started any earlier, it competes with the
 * page's code, fonts and images for the connection and the processor, and
 * a media element holds back the load event until it has data. A load
 * event held up by one slow request is not waited on past `cap` ms.
 */
export function useAfterLoad(cap = 4000) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idle = 0;
    let soon = 0;
    const on = () => setReady(true);
    /* Safari has no idle callback: a short pause stands in for one. */
    const hasIdle = typeof window.requestIdleCallback === "function";
    const settle = () => {
      if (hasIdle) idle = window.requestIdleCallback(on, { timeout: 1200 });
      else soon = window.setTimeout(on, 200);
    };
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    const late = window.setTimeout(on, cap);
    return () => {
      window.removeEventListener("load", settle);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(soon);
      window.clearTimeout(late);
    };
  }, [cap]);

  return ready;
}
