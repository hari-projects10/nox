import { notFound } from "next/navigation";

import { getService, SERVICES } from "@/lib/services";
import { CARD_SIZE, CARD_TYPE, shareCard } from "@/lib/share-card";
import { site } from "@/lib/site";

export const alt = `A service by ${site.name}, a design and engineering studio`;
export const size = CARD_SIZE;
export const contentType = CARD_TYPE;

export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const service = getService((await params).slug);
  if (!service) notFound();
  return shareCard({
    headline: service.headline,
    line: service.summary,
    pictures: [`${service.slug}.jpg`],
  });
}
