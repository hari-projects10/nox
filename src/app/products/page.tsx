import type { Metadata } from "next";

import { GatiAgent } from "@/components/products/gati-agent";
import { ProductOrbit } from "@/components/products/product-orbit";
import { Deployments } from "@/components/sections/deployments";
import { Labs } from "@/components/sections/labs";
import { GATWEB } from "@/lib/products";

export const metadata: Metadata = {
  title: "Products",
  description:
    "GatWeb, fast search-ready websites, and Gati, a private AI agent for your services. Built and looked after by GATVEON.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <main>
      <ProductOrbit shelf={GATWEB} />

      <GatiAgent />

      <Deployments />

      <Labs />
    </main>
  );
}
