import { cn } from "@/lib/utils";

const PRODUCTS = [
  { id: "gatweb", n: "01", name: "GatWeb" },
  { id: "gati", n: "02", name: "Gati" },
] as const;

/**
 * "Our products: 01 GatWeb · 02 Gati". Sits at the top of each product
 * section, so a visitor always knows these are GATVEON's own products and
 * can jump between them.
 */
export function ProductTabs({
  current,
  className,
}: {
  current: (typeof PRODUCTS)[number]["id"];
  className?: string;
}) {
  return (
    <nav
      aria-label="GATVEON products"
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-white/75 p-1 shadow-[0_8px_24px_-16px_rgb(46_16_101_/_0.45)] ring-1 ring-black/[0.08] backdrop-blur-md",
        className,
      )}
    >
      <span className="hidden items-center gap-2.5 pl-3 pr-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ink-muted sm:inline-flex">
        <span aria-hidden="true" className="h-px w-5 bg-gradient-to-r from-accent-from to-accent-to" />
        Our products
      </span>
      {PRODUCTS.map((item) => {
        const on = item.id === current;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={on ? "true" : undefined}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-300",
              on ? "bg-headline text-white" : "text-headline hover:bg-accent-wash",
            )}
          >
            <span className={cn("text-[10px] tabular-nums", on ? "text-white/55" : "text-ink-muted")}>
              {item.n}
            </span>
            {item.name}
          </a>
        );
      })}
    </nav>
  );
}
