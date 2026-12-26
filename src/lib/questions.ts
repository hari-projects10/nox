import { GATWEB_PLANS, rupees } from "@/lib/products";
import type { Question } from "@/lib/services";
import { site, whatsappWith } from "@/lib/site";

/**
 * The questions answered on the pages themselves. Each page has its own set
 * and nothing is asked twice across the site; each service's questions sit
 * with the rest of its copy in services.ts.
 *
 * The assistant answers many of the same things (lib/chat/faq.ts): keep the
 * two telling one story. Links are written "[words](/address)".
 */

const { email, whatsapp } = site.contact;

/** Home: the studio. */
export const STUDIO_QUESTIONS: Question[] = [
  {
    q: `What does ${site.name} do?`,
    a: `${site.name} is a design and engineering studio based in ${site.place.name}, working with clients worldwide. We build [AI agents](/services/ai-agents), [AI systems](/services/ai-systems), [custom software](/services/software), [websites](/services/websites) and [mobile apps](/services/mobile-apps), and we take care of [automation](/services/automation), [design](/services/design) and [video editing](/services/video-editing). One team takes a project from the first idea to launch and stays on afterwards.`,
  },
  {
    q: "How much does a project cost?",
    a: "It depends on what the product has to do, how many screens it needs and what it has to connect to. We don’t bill by the hour. After a short call you get a written scope with one fixed price, so you know the full cost before any work starts. Each [service page](/services) explains what moves the price.",
  },
  {
    q: "How long does a project take?",
    a: "Focused websites move quickly. Larger apps and AI systems take longer and are planned in stages. Either way, the timeline and its milestones are in the written scope before we begin. If you have a launch date in mind, tell us and we will plan around it.",
  },
  {
    q: "Who will I be working with?",
    a: "The people designing and building your product. There are no layers of account managers in between, so your questions are answered by someone who knows the work. There is more about how we think on the [About page](/about).",
  },
  {
    q: `Where is ${site.name} based, and do you work worldwide?`,
    a: `${site.name} is based in ${site.place.name}, and works with clients worldwide. We keep teams small and focused, and calls, designs and progress are all shared online, so distance doesn’t slow a project down.`,
  },
  {
    q: "Can I see examples of your work?",
    a: "Yes. Smart HR and Veloce are two interactive demo builds you can open and use on the [Products page](/products#work). We also run two products of our own, [GatWeb](/products#gatweb) and [Gati](/products#gati). For a walk through more of our work, ask us for a call.",
  },
  {
    q: "What happens after launch?",
    a: "We stay. Launch is where real use begins, so we support the product, measure how it is doing and keep improving it with you.",
  },
  {
    q: `How do I contact ${site.name}?`,
    a: `Email [${email}](mailto:${email}) or message us on WhatsApp at [${whatsapp.display}](${whatsapp.start}). Tell us what you want to build and what it should change for your business. We set up a short discovery call, then send a written scope.`,
  },
];

/** Services: choosing and starting. */
export const SERVICES_QUESTIONS: Question[] = [
  {
    q: "Which service do I need?",
    a: "Start from the problem. Customers waiting for answers: an [AI agent](/services/ai-agents). Staff searching through documents: an [AI system](/services/ai-systems). Work stuck in spreadsheets: [custom software](/services/software) or [automation](/services/automation). Not being found or chosen online: a [website](/services/websites). Something people use every day on the move: a [mobile app](/services/mobile-apps). If you’re not sure, describe the problem and we will suggest where to start.",
  },
  {
    q: "Can one project include several services?",
    a: "Yes. A popular combination is a website with an AI agent that answers visitors and captures leads. Design, development and AI come from the same team, in one scope with one price.",
  },
  {
    q: "Can we start small and add more later?",
    a: "Yes, and for larger ideas we recommend it. Apps, platforms and AI systems are planned in stages, each useful on its own, so you learn from real use before paying for the next one.",
  },
  {
    q: "What should I prepare for the first call?",
    a: "Nothing formal. It helps to know what you want to change in your business, who will use the product, which tools it has to work with, and a launch date if there is one. A few links to things you like say more than a long document.",
  },
];

const [starter, business, premium] = GATWEB_PLANS;

/** Products: GatWeb and Gati. */
export const PRODUCT_QUESTIONS: Question[] = [
  {
    q: "What is GatWeb?",
    a: `GatWeb is a website builder for local businesses, made by ${site.name}, a studio based in ${site.place.name}, and working worldwide. You pick a design made for your kind of business, add your details in simple boxes, and our team checks everything and puts the website online. It is made for shops, restaurants, salons, gyms, clinics, real estate and other local services.`,
  },
  {
    q: "How much does GatWeb cost?",
    a: `Designing your website is free, and you pay only when it goes live. ${starter.name} is ${rupees(starter.monthly)} a month, ${business.name} is ${rupees(business.monthly)} and ${premium.name} is ${rupees(premium.monthly)}. There is no setup fee and no contract: you pay one month at a time. The [GatWeb pricing page](https://gatweb.gatveon.com/pricing) always has the current plans.`,
  },
  {
    q: "What is included in each GatWeb plan?",
    a: `${starter.name} has what a local business needs to be found and contacted: every design, secure hosting, a WhatsApp button, tap to call, contact forms, a map and directions. ${business.name} adds online orders, bookings, UPI payments and a chat assistant, and our team makes your changes for you. With ${premium.name} we also write the words, match your brand and type in your full menu or price list.`,
  },
  {
    q: "Do I need my own domain name?",
    a: `No. Every plan includes a free address like yourname.gatveon.com. If you want your own .com or .in, you buy it separately, and we connect it for you on the ${business.name} and ${premium.name} plans.`,
  },
  {
    q: "What is Gati?",
    a: "Gati is an AI assistant that lives on a business’s website. It answers customers the moment they ask, day and night, with the timings, address, prices and offers you give it, and sends anything it can’t answer to your WhatsApp.",
  },
  {
    q: "How do I get Gati on my website?",
    a: `A chat assistant is part of GatWeb’s ${business.name} and ${premium.name} plans. If your website was made somewhere else, [message us on WhatsApp](${whatsappWith(`Hi ${site.name}, I'd like Gati on my website.`)}) and we will tell you what is possible.`,
  },
  {
    q: "Can Gati give customers wrong information?",
    a: "Gati uses only the details you have given it, and you can add your own questions and answers for it to use word for word. When it doesn’t have an answer, it passes the question to your WhatsApp instead of guessing.",
  },
];
