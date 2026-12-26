import { GATI_SUMMARY, GATWEB, GATWEB_PLANS, rupees } from "@/lib/products";
import { PRODUCT_QUESTIONS, SERVICES_QUESTIONS, STUDIO_QUESTIONS } from "@/lib/questions";
import { withAbsoluteLinks } from "@/lib/rich-text";
import { PROCESS, type Question, servicePath, SERVICES } from "@/lib/services";
import { site } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";

/*
 * /llms.txt: the site in one plain page, for AI assistants and agents that
 * look for it (llmstxt.org). Google Search ignores the file; it is here for
 * the tools that do read it, and costs nothing, as every line comes from the
 * copy the pages already use.
 */
export const dynamic = "force-static";

const url = (path: string) => new URL(path, SITE_URL).href;
const { email, whatsapp } = site.contact;

const answers = (questions: Question[]) =>
  questions.map(({ q, a }) => `### ${q}\n\n${withAbsoluteLinks(a, SITE_URL)}`).join("\n\n");

const BODY = `# ${site.name}

> ${site.definition}

- Based in: ${site.place.name}
- Works with: clients worldwide, remotely
- Pricing: one fixed price per project, agreed in a written scope before work starts
- Contact: ${email}, or WhatsApp ${whatsapp.display} (${whatsapp.link})

## Services

${SERVICES.map(({ slug, name, summary }) => `- [${name}](${url(servicePath(slug))}): ${summary}`).join("\n")}

## Products

- [${GATWEB.name}](${GATWEB.url}): ${GATWEB.subline} Plans: ${GATWEB_PLANS.map(({ name, monthly }) => `${name} ${rupees(monthly)}`).join(", ")} a month.
- [Gati](${url("/products#gati")}): ${GATI_SUMMARY}

## Demos

- [Smart HR](${url("/products#work")}): an operations console where AI agents run payroll, leave, hiring and approvals. A demo build, not client work.
- [Veloce](${url("/products#work")}): a companion app for electric cars with live battery data and a 3D model of the car. A demo build, not client work.

## How a project runs

${PROCESS.map(({ title, body }, i) => `${i + 1}. ${title}: ${body}`).join("\n")}

## Pages

- [About ${site.name}](${url("/about")}): who we are, how we work and why
- [Services](${url("/services")}): all eight services and how a project runs
- [Products](${url("/products")}): GatWeb, Gati and the live demos

## Questions about ${site.name}

${answers(STUDIO_QUESTIONS)}

## Questions about our services

${answers(SERVICES_QUESTIONS)}

## Questions about our products

${answers(PRODUCT_QUESTIONS)}
`;

export function GET() {
  return new Response(BODY, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
