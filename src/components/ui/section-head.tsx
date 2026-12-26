import type { ReactNode } from "react";

import { Eyebrow } from "./eyebrow";

/** A section's label and heading, set the way every light page sets them. */
export function SectionHead({
  label,
  title,
  id,
  children,
  className,
}: {
  label: string;
  title: string;
  id?: string;
  /** Anything that belongs right under the heading. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Eyebrow>{label}</Eyebrow>
      <h2
        id={id}
        className="mt-6 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-medium leading-[1.04] tracking-tighter text-headline"
      >
        {title}
      </h2>
      {children}
    </div>
  );
}
