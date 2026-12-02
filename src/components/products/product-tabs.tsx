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
        "inline-flex items-center gap-1 rounded-full bg-[#fbfaf6]/80 p-1 shadow-[0_0_0_1px_rgba(20,20,20,0.1),0_6px_20px_-12px_rgba(58,44,28,0.35)] backdrop-blur-md",
        className,
      )}
    >
      <span className="hidden pl-3 pr-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#86827a] sm:inline">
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
              on ? "bg-[#141414] text-white" : "text-[#141414] hover:bg-black/[0.06]",
            )}
          >
            <span className={cn("text-[10px] tabular-nums", on ? "text-white/55" : "text-[#86827a]")}>
              {item.n}
            </span>
            {item.name}
          </a>
        );
      })}
    </nav>
  );
}
