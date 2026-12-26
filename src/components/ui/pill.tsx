import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The site's one button: a pill with a round chip at its end, the same
 * shape as the "Ask Gatveon" launcher in the corner.
 *
 *   solid    the main action of a section (black, white chip)
 *   ghost    a way on to another page (frosted white, dark chip)
 *   inverse  an action set on footage (white, dark chip)
 *
 *   md    the standard size
 *   sm    inside a card
 *   auto  sm on phones, md from 640px: for a pair that must share a row
 *
 * A class builder rather than a component, so it fits an <a>, a <button>
 * or a motion element alike.
 */
export type PillTone = "solid" | "ghost" | "inverse";
export type PillSize = "md" | "sm" | "auto";

const PILL_SIZE: Record<PillSize, string> = {
  md: "h-12 gap-3 pl-6 pr-1.5 text-[15px]",
  sm: "h-10 gap-2.5 pl-4 pr-1 text-[13.5px]",
  auto: "h-10 gap-2.5 pl-4 pr-1 text-[13.5px] sm:h-12 sm:gap-3 sm:pl-6 sm:pr-1.5 sm:text-[15px]",
};
const CHIP_SIZE: Record<PillSize, string> = { md: "size-9", sm: "size-8", auto: "size-8 sm:size-9" };

export function pill(tone: PillTone = "solid", size: PillSize = "md", className?: string) {
  return cn(
    "group/pill relative inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full font-medium outline-none",
    "transition-[background-color,box-shadow,color] duration-300 ease-out-expo",
    "focus-visible:ring-2 focus-visible:ring-accent-soft/70 focus-visible:ring-offset-2",
    PILL_SIZE[size],
    tone === "solid" &&
      "bg-headline text-white shadow-pill hover:shadow-[0_18px_38px_-14px_rgb(124_58_237_/_0.55)]",
    tone === "ghost" &&
      "bg-white/70 text-headline ring-1 ring-inset ring-black/[0.08] hover:bg-white hover:shadow-[0_14px_30px_-18px_rgb(46_16_101_/_0.4)]",
    tone === "inverse" && "bg-white text-headline hover:shadow-[0_18px_38px_-14px_rgb(167_139_250_/_0.6)]",
    className,
  );
}

/** The round end of a pill, with its arrow (or another icon). */
export function PillChip({
  tone = "solid",
  size = "md",
  icon: Icon = ArrowUpRight,
  turn = true,
}: {
  tone?: PillTone;
  size?: PillSize;
  icon?: LucideIcon;
  /** Turn the icon a quarter on hover: right for arrows, not for others. */
  turn?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full",
        CHIP_SIZE[size],
        tone === "solid" ? "bg-white text-headline" : "bg-headline text-white",
      )}
    >
      <Icon
        className={cn(
          "size-4 transition-transform duration-500 ease-out-expo",
          turn && "group-hover/pill:rotate-45",
        )}
        strokeWidth={1.8}
      />
    </span>
  );
}
