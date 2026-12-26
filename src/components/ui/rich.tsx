import { Fragment } from "react";

import { pieces } from "@/lib/rich-text";

/**
 * Copy with its links live (see lib/rich-text.ts). Plain anchors, so the
 * route curtain runs on the way to another page.
 */
export function Rich({ children }: { children: string }) {
  return pieces(children).map(({ text, href }, i) => {
    if (!href) return <Fragment key={i}>{text}</Fragment>;
    const away = href.startsWith("http");
    return (
      <a
        key={i}
        href={href}
        target={away ? "_blank" : undefined}
        rel={away ? "noopener noreferrer" : undefined}
        className="font-medium text-headline underline decoration-accent-soft/40 underline-offset-[3px] transition-colors duration-300 hover:decoration-accent-soft"
      >
        {text}
      </a>
    );
  });
}
