import { CARD_SIZE, CARD_TYPE, shareCard } from "@/lib/share-card";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.hero.headline}`;
export const size = CARD_SIZE;
export const contentType = CARD_TYPE;

export default function OpenGraphImage() {
  return shareCard({ headline: site.hero.headline, line: site.hero.subheadline });
}
