import { SERVICES } from "@/lib/services";
import { CARD_SIZE, CARD_TYPE, shareCard } from "@/lib/share-card";
import { site } from "@/lib/site";

export const alt = `${site.name}: AI, software and design, built by one studio`;
export const size = CARD_SIZE;
export const contentType = CARD_TYPE;

export default function OpenGraphImage() {
  return shareCard({
    headline: "AI, software and design, built by one studio",
    line: "Eight services, from AI agents and software to design and video.",
    pictures: SERVICES.map(({ slug }) => `${slug}.jpg`),
  });
}
