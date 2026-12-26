import { GATI_SUMMARY, GATWEB, GATWEB_PLANS } from "@/lib/products";
import { plain } from "@/lib/rich-text";
import { type Question, SERVICES, type Service, servicePath } from "@/lib/services";
import { site } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";

/**
 * Structured data (schema.org), built from the same copy the pages show.
 *
 * It tells search engines and AI assistants, without guesswork, that GATVEON
 * is an organisation, what it offers, and which page is about what. Every
 * entity has one @id, so the pages describe one connected thing and not a
 * new one each time. Nothing here may say more than the page itself does:
 * no ratings, no reviews, no addresses we have not published.
 */

const at = (path: string) => new URL(path, SITE_URL).href;

const ORGANIZATION = { "@id": at("/#organization") };
const WEBSITE = { "@id": at("/#website") };

const AREA = [{ "@type": "Place", name: "Worldwide" }, { "@type": "Country", name: "India" }];

/** One page's data, ready for <JsonLd>. */
export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

/** The studio. On every page, so any one of them is enough to know it. */
export const organization = {
  "@type": "Organization",
  ...ORGANIZATION,
  name: site.name,
  alternateName: "Gatveon",
  url: SITE_URL.href,
  logo: {
    "@type": "ImageObject",
    url: at("/brand/gatveon-mark-512.png"),
    width: 512,
    height: 512,
  },
  image: at("/opengraph-image"),
  description: site.definition,
  /* As much of the address as the site itself gives. */
  address: {
    "@type": "PostalAddress",
    addressRegion: site.place.region,
    addressCountry: site.place.country,
  },
  email: site.contact.email,
  telephone: site.contact.whatsapp.display,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    email: site.contact.email,
    telephone: site.contact.whatsapp.display,
    url: site.contact.whatsapp.link,
  },
  areaServed: AREA,
  knowsAbout: SERVICES.map((service) => service.name),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: `${site.name} services`,
    itemListElement: SERVICES.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        "@id": at(`${servicePath(service.slug)}#service`),
        name: service.name,
        url: at(servicePath(service.slug)),
      },
    })),
  },
  brand: [
    { "@type": "Brand", name: GATWEB.name, url: GATWEB.url },
    { "@type": "Brand", name: "Gati", url: at("/products#gati") },
  ],
  ...(site.profiles.length > 0 && { sameAs: site.profiles }),
};

export const website = {
  "@type": "WebSite",
  ...WEBSITE,
  name: site.name,
  alternateName: "Gatveon",
  url: SITE_URL.href,
  description: site.definition,
  inLanguage: "en",
  publisher: ORGANIZATION,
};

export function webPage({
  path,
  name,
  description,
  updated,
  type = "WebPage",
  mainEntity,
}: {
  path: string;
  name: string;
  description: string;
  updated: string;
  type?: "WebPage" | "AboutPage" | "CollectionPage";
  /** What the page is about, by its @id: the studio, unless told. */
  mainEntity?: object;
}) {
  return {
    "@type": type,
    "@id": at(`${path}#webpage`),
    url: at(path),
    name,
    description,
    dateModified: updated,
    inLanguage: "en",
    isPartOf: WEBSITE,
    publisher: ORGANIZATION,
    ...(mainEntity ? { mainEntity } : { about: ORGANIZATION }),
  };
}

/** The way down to a page: [name, path] from the top. */
export const breadcrumbs = (...trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: at(path),
  })),
});

export const faqPage = (path: string, questions: Question[]) => ({
  "@type": "FAQPage",
  "@id": at(`${path}#questions`),
  mainEntity: questions.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: plain(a) },
  })),
});

export const serviceRef = (service: Service) => ({ "@id": at(`${servicePath(service.slug)}#service`) });

export const serviceNode = (service: Service) => ({
  "@type": "Service",
  ...serviceRef(service),
  name: service.name,
  serviceType: service.title,
  description: service.answer.map(plain).join(" "),
  url: at(servicePath(service.slug)),
  provider: ORGANIZATION,
  areaServed: AREA,
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: `${service.name}: what we build`,
    itemListElement: service.builds.map(({ title, body }) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: title, description: plain(body) },
    })),
  },
});

/** The eight services, as the list on the Services page. */
export const serviceList = {
  "@type": "ItemList",
  "@id": at("/services#list"),
  itemListElement: SERVICES.map((service, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: service.name,
    url: at(servicePath(service.slug)),
  })),
};

/** GATVEON's own products. */
export const productNodes = [
  {
    "@type": "WebApplication",
    "@id": at("/products#gatweb"),
    name: GATWEB.name,
    alternateName: "Gatweb",
    url: GATWEB.url,
    description: GATWEB.subline,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any, in a web browser",
    featureList: GATWEB.volumes.map((volume) => `${volume.title}: ${volume.note}`),
    creator: ORGANIZATION,
    offers: GATWEB_PLANS.map(({ name, monthly }) => ({
      "@type": "Offer",
      name,
      price: monthly,
      priceCurrency: "INR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: monthly,
        priceCurrency: "INR",
        unitText: "month",
        billingDuration: "P1M",
      },
      url: new URL("/pricing", GATWEB.url).href,
    })),
  },
  {
    "@type": "SoftwareApplication",
    "@id": at("/products#gati"),
    name: "Gati",
    url: at("/products#gati"),
    description: GATI_SUMMARY,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any, in a web browser",
    creator: ORGANIZATION,
  },
];
