import { GatiAgent } from "@/components/products/gati-agent";
import { ProductOrbit } from "@/components/products/product-orbit";
import { Deployments } from "@/components/sections/deployments";
import { Labs } from "@/components/sections/labs";
import { Questions } from "@/components/sections/questions";
import { JsonLd } from "@/components/ui/json-ld";
import { pageMetadata } from "@/lib/page-metadata";
import { PRODUCTS_UPDATED } from "@/lib/pages";
import { GATWEB, GATWEB_PLANS, rupees } from "@/lib/products";
import { PRODUCT_QUESTIONS } from "@/lib/questions";
import { breadcrumbs, faqPage, graph, productNodes, webPage } from "@/lib/schema";
import { site, whatsappWith } from "@/lib/site";

const TITLE = "Products: Website Builder and AI Agent for Business";
const DESCRIPTION = `GatWeb puts a local business online from ${rupees(GATWEB_PLANS[0].monthly)} a month. Gati answers its customers day and night. Built by ${site.name}, based in ${site.place.name}, working worldwide.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/products" });

export default function ProductsPage() {
  return (
    <main>
      <ProductOrbit shelf={GATWEB} />

      <GatiAgent />

      <Deployments />

      <Labs />

      <Questions
        title="GatWeb and Gati, explained"
        questions={PRODUCT_QUESTIONS}
        ask={whatsappWith(`Hi ${site.name}, I have a question about your products.`)}
      />

      <JsonLd
        data={graph(
          webPage({
            path: "/products",
            name: `${TITLE} | ${site.name}`,
            description: DESCRIPTION,
            updated: PRODUCTS_UPDATED,
            type: "CollectionPage",
          }),
          ...productNodes,
          breadcrumbs(["Home", "/"], ["Products", "/products"]),
          faqPage("/products", PRODUCT_QUESTIONS),
        )}
      />
    </main>
  );
}
