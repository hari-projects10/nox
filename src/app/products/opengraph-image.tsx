import { CARD_SIZE, CARD_TYPE, shareCard } from "@/lib/share-card";
import { site } from "@/lib/site";

export const alt = `${site.name} products: GatWeb and Gati`;
export const size = CARD_SIZE;
export const contentType = CARD_TYPE;

export default function OpenGraphImage() {
  return shareCard({
    headline: "A website and an AI agent for your business",
    line: "GatWeb puts you online. Gati answers your customers, day and night.",
    pictures: ["products.jpg"],
  });
}
