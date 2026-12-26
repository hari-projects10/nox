import { CARD_SIZE, CARD_TYPE, shareCard } from "@/lib/share-card";
import { site } from "@/lib/site";

export const alt = `About ${site.name}, an independent design and engineering studio`;
export const size = CARD_SIZE;
export const contentType = CARD_TYPE;

export default function OpenGraphImage() {
  return shareCard({
    headline: "We build what moves your business.",
    line: "An independent studio based in Kerala, India, working with clients worldwide.",
    pictures: ["about.jpg"],
    dark: true,
  });
}
