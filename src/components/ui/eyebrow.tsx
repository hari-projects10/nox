import type { ElementType, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The label over every section and row of the light pages: a short violet
 * rule, then the name in small spaced capitals. One style everywhere, so the
 * pages read as one system the way the About page does with its own labels.
 * `onDark` is for labels set on footage.
 */
export function Eyebrow({
  children,
  onDark = false,
  as: Tag = "p",
  className,
}: {
  children: ReactNode;
  onDark?: boolean;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        "flex w-fit items-center gap-3 text-[11px] font-semibold uppercase leading-none tracking-[0.24em]",
        onDark ? "text-white/75" : "text-ink-muted",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="h-px w-8 shrink-0 bg-gradient-to-r from-accent-from via-accent-soft to-accent-to"
      />
      {children}
    </Tag>
  );
}
