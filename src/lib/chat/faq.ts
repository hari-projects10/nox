import { GATWEB, GATWEB_PLANS, rupees } from "@/lib/products";
import { site } from "@/lib/site";

/**
 * Prepared answers for the questions most visitors ask first.
 *
 * They cost no model quota, and each topic has several wordings so a
 * repeated question never gets the same reply twice. Anything they don't
 * cover cleanly goes to the model:
 *
 *   - long or detailed messages (a specific brief deserves a specific answer)
 *   - messages carrying an email or phone number (the model saves the lead)
 *   - a topic whose wordings have all been used in this conversation
 *   - a question about GatWeb or Gati other than what it is or costs
 *
 * Messages in other languages simply don't match the English patterns.
 */

const NAME = site.name;
const EMAIL = site.contact.email;
const WHATSAPP = site.contact.whatsapp.link;
const PLACE = site.place.name;

type Faq = { id: string; match: RegExp; answers: string[]; product?: boolean };

const PLANS = `${GATWEB.url}/pricing`;
const [starter, business, premium] = GATWEB_PLANS;

/* Order matters: the first match wins, so narrower topics come first. */
const FAQS: Faq[] = [
  /* Our own products. The wording and the prices are the Products page's. */
  {
    id: "gatweb-pricing",
    product: true,
    match: /^(?=.*\bgat ?web\b)(?=.*\b(price|prices|pricing|cost|costs|how much|plans?|charges?|fees?|monthly|is gat ?web free)\b)/,
    answers: [
      `Designing your website on GatWeb is free, and you pay only when it goes live. Plans start at ${rupees(starter.monthly)} a month, with no setup fee and no contract. You can compare them at ${PLANS}. What kind of business is it for?`,
      `GatWeb has set monthly plans: ${starter.name} is ${rupees(starter.monthly)}, ${business.name} is ${rupees(business.monthly)} and ${premium.name} is ${rupees(premium.monthly)}. There's no setup fee and no contract. What each one includes is at ${PLANS}. Which business would the website be for?`,
      `GatWeb plans run from ${rupees(starter.monthly)} to ${rupees(premium.monthly)} a month, and you pay one month at a time. It costs nothing to design your website first and see how it looks. The current plans are at ${PLANS}.`,
    ],
  },
  {
    id: "gatweb",
    product: true,
    match: /^((what ?'?s|what is|tell me( more)? about|about|explain|how does|what does) )?gat ?web( do| work)?$/,
    answers: [
      `GatWeb is our website builder for local businesses. You pick a design, add your details, and our team checks everything and puts the website online for you. You can start at ${GATWEB.url}. What kind of business do you run?`,
      `GatWeb is one of our own products, made for shops, restaurants, salons, gyms, clinics and other local businesses. Choose a look, type in your details, and we take it live. Try it at ${GATWEB.url}. What would your website be for?`,
      `It's a simple way to get a local business online: browse designs on GatWeb, fill in simple boxes, and we check every detail and publish the site for you. Designing is free, so have a go at ${GATWEB.url}.`,
    ],
  },
  {
    id: "gati",
    product: true,
    match: /^((what ?'?s|what is|who is|tell me( more)? about|about|explain|how does|what does) )?gati( do| work)?$/,
    answers: [
      `Gati is our AI assistant for business websites. It answers customers day and night from the details you give it, and sends anything it can't answer to your WhatsApp. What do your customers ask most often?`,
      `Gati lives on a business's website and answers customers the moment they ask, with the timings, address, prices and offers you give it. When it doesn't have an answer, it passes the question to your WhatsApp. Do you have a website already?`,
      `Gati answers your website's visitors for you, day and night. A chat assistant is part of GatWeb's ${business.name} and ${premium.name} plans, and if your website was made somewhere else, our team can tell you what is possible. Which would it be for you?`,
    ],
  },
  {
    id: "greeting",
    match: /^(hi+|hello+|hey+|hii+|hai|yo|hola|namaste|vanakkam|good (morning|afternoon|evening)|greetings)( there| team| gatveon)?$/,
    answers: [
      `Hi there! What are you hoping to build? A website, an app, an AI agent, or something else entirely?`,
      `Hello! Tell me a little about your project and I'll show you how ${NAME} can help.`,
      `Hey, welcome to ${NAME}. Are you exploring an idea, or do you already have a project in mind?`,
      `Hi! I can walk you through our services, show you our work, or connect you with the team. Where would you like to start?`,
      `Hello and welcome. What kind of product are you thinking about: web, mobile, AI, or design?`,
      `Hey! Happy to help. What's the problem you're looking to solve for your business?`,
      `Hi, great to have you here. Ask me anything about ${NAME}, or tell me what you'd like to build.`,
      `Welcome! Whether it's a new website, an app or an AI agent, I can point you in the right direction. What's on your mind?`,
    ],
  },
  /* Where we are, always with the rest of the world in the same breath. A
     city, a street or a visit is for the team to answer: those go to the model. */
  {
    id: "location",
    match: /^(where (are|r) (you|u)( guys)?|where do you work from|where ?('?s| is) (gatveon+|your (office|studio|team|company|agency)))( (based|located|from))?( in india)?$|^(what|which) (country|state|part of india) (are you|is gatveon+)( (based|located))?( (in|from))?$|^((what ?'?s|what is) )?(your|gatveon+'?s?) location$|^location$|^(are you|is gatveon+)( guys)?( (based|located))? (in|from) (kerala|india)$|^(are you|is gatveon+|is this) an? indian (company|studio|agency|team)$/,
    answers: [
      `We're based in ${PLACE}, and we work with clients worldwide. Calls, designs and progress are all shared online, so distance doesn't slow a project down. Where are you based?`,
      `${NAME} is based in ${PLACE}, and works with clients across India and around the world. Wherever you are, you talk directly to the people building your product. What are you hoping to build?`,
      `Home is ${PLACE}, and the work is worldwide. Every call, design and update is shared online, so it works from any country. What would you like to create?`,
      `You'll find us in ${PLACE}, working with businesses all over the world. What kind of project do you have in mind?`,
      `We work from ${PLACE}, for clients in India and anywhere else in the world. It all starts with a short call. What would you want to talk through first?`,
    ],
  },
  {
    id: "worldwide",
    match: /^(do|can|will|would) you( guys)?( also)? (work|take|accept|serve|deal)\b.*\b(outside( of)? india|abroad|overseas|internationally|worldwide|globally|remotely|other countries|(around|all over|anywhere in) the world|(international|overseas|foreign) (clients?|customers?|projects?|businesses|companies|brands)|(clients?|customers?|people|businesses|companies|brands) (in|from|based in) (the )?(us|usa|uk|uae|united states|united kingdom|america|canada|europe|germany|australia|new zealand|singapore|dubai|qatar|saudi( arabia)?|gulf|middle east))$/,
    answers: [
      `Yes, we work with clients worldwide. We're based in ${PLACE}, and calls, designs and progress are all shared online, so distance doesn't slow a project down. Which country are you in?`,
      `We do. ${NAME} is based in ${PLACE}, and works with clients across India and around the world. Wherever you are, the people building your product are the people on your calls. What are you planning?`,
      `Absolutely. From ${PLACE}, we work with businesses anywhere in the world, with a written scope, a fixed price and regular check-ins. What would you like to build?`,
      `Yes, wherever in the world you are. We're in ${PLACE}, and everything from the first call to the launch can happen online. What's the project?`,
    ],
  },
  {
    id: "contact",
    match: /\b(contact|reach (you|out)|get in touch|talk to (someone|a person|a human|the team|you)|speak (to|with)|book (a )?(call|meeting)|schedule (a )?(call|meeting)|call me|phone number|your (email|number|phone)|whatsapp)\b/,
    answers: [
      `Happy to set that up. Share your name and an email or phone number here and the team will reach out to arrange a time. You can also message us on WhatsApp at ${WHATSAPP} or email ${EMAIL}.`,
      `Of course. Drop your name and the best email or number to reach you, and I'll pass it straight to the team. Or message us directly on WhatsApp: ${WHATSAPP}`,
      `The quickest way is to leave your name and contact details right here, and the team will get back to you to schedule a call. Email works too: ${EMAIL}.`,
      `Sure! Tell me your name, an email or phone number, and a line about your project, and I'll make sure the team follows up.`,
      `You can reach the team on WhatsApp at ${WHATSAPP} or by email at ${EMAIL}. Or share your name and contact details with me and they'll reach out to you.`,
      `Let's get you connected. What's your name, and what's the best email or phone number for the team to use?`,
      `Absolutely. A short discovery call is the best first step. Share your name and how to reach you, and the team will arrange a time that suits you.`,
      `Glad you'd like to talk. Leave your name and an email or number here, or email ${EMAIL} if you prefer, and we'll be in touch.`,
    ],
  },
  {
    id: "pricing",
    match: /\b(price|prices|pricing|cost|costs|how much|budget|rate|rates|charge|charges|fee|fees|quote|quotation|expensive|affordable|cheap)\b/,
    answers: [
      `Pricing depends on scope: what the product needs to do, how many screens, and which integrations. After a short discovery call you get a fixed quote, so there are no surprises.`,
      `Every project is priced on what it actually needs. We start with a quick call, then send a written scope with a fixed price and timeline.`,
      `There's no one-size price, since a landing page and an AI platform are very different builds. Tell us about your project and you'll get a clear, fixed quote after a short call.`,
      `We quote a fixed price per project rather than charging by the hour. A short discovery call is all it takes to put a number on it.`,
      `Cost comes down to scope and complexity. Share what you have in mind and the team will come back with a fixed-price proposal.`,
      `We keep pricing simple: one discovery call, then a written scope with a fixed price. Would you like to set that up?`,
      `It really depends on what you'd like built. The good news is you'll get a fixed quote up front, after a quick conversation about your goals.`,
      `Each project gets its own fixed-price quote once we understand the scope. If you share a few details, I can pass them to the team to get that started.`,
    ],
  },
  {
    id: "timeline",
    match: /\b(how long|timeline|time ?frame|turnaround|deadline|how (soon|fast|quickly)|when can you (start|deliver|finish)|delivery time|take to (build|make|develop|finish))\b/,
    answers: [
      `It depends on scope. Focused websites move quickly, while larger apps and AI systems take longer. You get a fixed timeline in the written scope before any work starts.`,
      `Timelines are set per project. After a short discovery call, the scope we send includes a clear schedule with milestones.`,
      `Smaller builds can move fast, and bigger platforms are planned in stages. Either way, you'll know the exact timeline before we begin.`,
      `We agree on the timeline up front, as part of the written scope. If you have a deadline in mind, share it and the team will plan around it.`,
      `That comes down to what's being built. Tell us about the project and any launch date you're aiming for, and we'll give you a realistic, fixed schedule.`,
      `Every project gets a committed timeline in its scope. Got a launch date in mind? Let me know and I'll pass it on to the team.`,
      `Speed depends on scope and how quickly feedback flows. We map it all out in the proposal, so you know exactly when each stage lands.`,
    ],
  },
  {
    id: "process",
    match: /\b(process|how (does|do) (it|this|a project|you) work|how do (we|you) (start|begin|work)|what are the steps|steps involved|get started|onboarding|workflow)\b/,
    answers: [
      `It's simple: a short discovery call, then a written scope with a fixed price and timeline. After that we design, build and launch, with support after go-live. Shall we start with a quick call?`,
      `We start with a quick call to understand your goals. You then get a clear scope and a fixed quote, and once approved, we design, build and launch. What's the idea you'd like to bring to life?`,
      `Step one is a discovery call. Step two is a written scope with price and timeline. Then design, development and launch. Tell me a little about your project and we'll take it from there.`,
      `Every project follows the same path: discover, scope, design, build, launch, and you know the price and timeline before work begins. What are you hoping to build?`,
      `First we talk, so we understand the problem. Then we put it in writing with a fixed price, and our team designs, builds and ships it. Would you like to book that first conversation?`,
      `Getting started takes one conversation. From there you get a fixed-price scope, and we handle design, development and launch end to end. Share your name and email, and the team will reach out.`,
      `We keep it clear and predictable: a discovery call, a fixed-price proposal, then design and build with regular check-ins. What would you like to build first?`,
    ],
  },
  {
    id: "portfolio",
    match: /\b(portfolio|previous (work|projects)|past (work|projects)|your work|case stud(y|ies)|(see|show me) (some |your )?(examples|samples|work)|demos?|projects you('ve| have) (done|built))\b/,
    answers: [
      `The pieces in the Products section are a curated selection of demo work, not our full portfolio. Both are live, so try them for yourself. If you'd like to see more, we're happy to walk you through it on a short call.`,
      `Happy to show you. The Products section features a few demo builds rather than our complete body of work: Smart HR and Veloce, both live and clickable. Shall I set up a call to walk you through more?`,
      `What you'll find in the Products section are demo pieces that show how we design and build, not the full portfolio. For a deeper look at our work, the team can take you through it on a call.`,
      `Here's a glimpse: the Products section shares selected demos rather than every project. Want a walkthrough of more of our work? Leave your name and email and the team will arrange it.`,
      `Our site shows a small selection of demo work in the Products section, and you can try both live. We'd be glad to share more of our work on a short discovery call.`,
      `Of course. Please note the Products section holds demo pieces, a sample of how we work rather than our full portfolio. If you'd like to see more, just ask for a call.`,
      `The Products section holds a selection of our demo work, live and interactive. It's a sample rather than the full portfolio, so if you'd like to see more, we can walk you through it on a call.`,
    ],
  },
  {
    id: "ai-agents",
    match: /\b(ai agents?|agents?|chat ?bots?|automation|automate|ai assistant|virtual assistant|llm|gpt|artificial intelligence)\b/,
    answers: [
      `Yes, AI agents are one of our specialities. They don't just answer questions; they handle real workflows like bookings, lead follow-up and support. What would you love to take off your team's plate?`,
      `Definitely. We build agents that take work off your team: answering customers, qualifying leads, scheduling and routine operations. Which of those matters most for your business?`,
      `We do. An agent can handle enquiries around the clock, capture leads, book appointments, and hand off to your team when a person is needed. What kind of business do you run?`,
      `Absolutely. Our Smart HR demo shows AI agents running payroll, hiring and approvals, and we bring the same approach to support, sales and operations. Where does your team lose the most time?`,
      `Yes! Think of an agent as a teammate that never sleeps: it answers questions, books calls and follows up on leads, with every step reviewable. What would yours take care of?`,
      `We build custom AI agents around how your business actually works, from customer support to lead handling and internal operations. Tell me a little about how your team works today.`,
      `That's right in our wheelhouse. Tell me what tasks eat up your team's time, and I can suggest how an agent could take them on.`,
      `For sure. From a website assistant like me to agents that run entire workflows, we design them to save time and capture more business. What would you want yours to do?`,
    ],
  },
  /* Who is behind the studio, told the way the About page tells it, and
     always naming the "About page" so the thread offers a way there. An
     independent team, not a company: never a headcount, address or year. */
  {
    id: "about",
    match: /^(gatveon+|what is gatveon+|who (is|are) (behind )?(gatveon+|you)|who are you( guys)?|about (you|us|gatveon+)|tell me about (yourself|yourselves|you|gatveon+|your (team|studio|company))|(what|who) is your (team|studio)|your team|is gatveon+ a (company|team|studio|agency)|are you a (company|team|studio|agency))$|\b(your (mission|vision|values|story)|gatveon+'?s? (mission|vision|story)|why (choose|hire|pick) (you|gatveon+|us)|why should i (choose|hire|pick|work with) (you|gatveon+)|what makes (you|gatveon+) different|about page)\b/,
    answers: [
      `${NAME} is a design and engineering studio based in ${PLACE}, working with clients worldwide. We build websites, apps, AI agents and software for businesses that want to grow, from the first idea to launch day and beyond. You can read our full story on the About page. What are you hoping to build?`,
      `We're a team of designers and engineers turning bold ideas into products people love. Our mission is to give every ambitious business access to world-class design, engineering and AI, without the agency overhead. There's more on the About page. What's your project?`,
      `${NAME} started with one belief: good ideas deserve better than template work. We're based in ${PLACE}, we work with clients worldwide, and you talk directly to the people building your product. Our story is on the About page. Where would you like to start?`,
      `Think of ${NAME} as your product team. We listen, shape, build and then keep growing the product with you, with AI at the core wherever it pays off. The About page has the full picture. What would you like to create?`,
      `We're an independent studio of AI engineers, developers and designers, based in ${PLACE} and working worldwide. Craft in every detail, a direct line to the builders and real support after launch are what set us apart. Have a look at the About page, or tell me about your project?`,
    ],
  },
  {
    id: "services",
    match: /\b(what (do|can) you (do|build|make|offer)|services?|what does gatveon+ do|what you do|offerings?)\b/,
    answers: [
      `${NAME} builds AI agents, custom AI systems, software, websites and mobile apps, and handles automation, design and video editing too. What are you hoping to build?`,
      `We're a product studio: AI agents and AI systems, custom software, websites, iOS and Android apps, automation, design and video editing. What's on your roadmap?`,
      `In short, we cover it end to end: AI agents, AI systems, software development, websites, mobile apps, automation, design and video editing. What would you like to create?`,
      `Eight things, all under one roof: AI agents, AI systems, software, websites, mobile apps, automation, design and video editing. A popular combination is a website with an AI agent that answers and captures leads. What does your business need right now?`,
      `AI agents, AI systems, software development, websites, mobile apps, automation, design and video editing. Is there a particular project you have in mind?`,
      `${NAME} builds AI agents and AI systems, custom software, websites and mobile apps, automates manual work, and takes care of design and video editing. What would help your business most?`,
      `We help businesses launch and grow: AI agents, AI systems, software, websites and apps, plus automation, design and video editing to tie it together. Where would you like to start?`,
      `Think of us as your product team: AI agents, AI systems, software, websites, mobile apps, automation, design and video editing. Tell me about your idea and I'll point you to the right fit.`,
    ],
  },
];

/** Longer messages carry specifics a prepared answer would ignore. */
const MAX_LENGTH = 90;

/**
 * Contact details or an introduction mean a lead in progress: the model
 * handles it, so it can save the details rather than ask for them again.
 */
const PERSONAL = /[\w.+-]+@[\w-]+\.[\w.-]+|\d[\d\s-]{6,}\d|\b(my name|i am|i'm|this is)\b/i;

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'@.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.\s]+$/, "");

/**
 * GatWeb is sold on monthly plans, so the studio's own answers on price,
 * timing and process are wrong for it. While a product is what's being
 * talked about, only its answers apply, and the rest go to the model.
 */
const PRODUCT = /\b(gat ?web|gati)\b/i;

/** "Tell me more", "about it": asks to carry on with the last answer. */
const FOLLOW_UP =
  /^(about (it|that|this)|more|tell me more( about (it|that|this))?|(go on|continue|explain|elaborate)( more)?|what else|anything else|and)$/;

/**
 * The topic a follow-up continues: the prepared answer just given, so a
 * short "tell me more" gets another take on it instead of a model call.
 */
function followedUp(text: string, last: string) {
  return FOLLOW_UP.test(text) ? FAQS.find((entry) => entry.answers.includes(last)) : undefined;
}

/**
 * A prepared answer for the newest message, or null to ask the model.
 * Wordings already used in this conversation are skipped.
 */
export function answerFromFaq(history: { role: string; content: string }[]) {
  const latest = history.at(-1);
  if (!latest || latest.role !== "user") return null;

  const text = normalise(latest.content);
  if (!text || text.length > MAX_LENGTH || PERSONAL.test(latest.content)) return null;

  const last = history.slice(0, -1).findLast((turn) => turn.role === "assistant")?.content.trim() ?? "";
  const topics = PRODUCT.test(text) || PRODUCT.test(last) ? FAQS.filter((entry) => entry.product) : FAQS;
  const faq = topics.find((entry) => entry.match.test(text)) ?? followedUp(text, last);
  if (!faq) return null;

  const said = new Set(history.filter((turn) => turn.role === "assistant").map((turn) => turn.content.trim()));
  const fresh = faq.answers.filter((answer) => !said.has(answer));
  if (!fresh.length) return null;

  return fresh[Math.floor(Math.random() * fresh.length)];
}

/**
 * Stream a prepared answer the way a model reply arrives: a short pause,
 * then a few words at a time.
 */
export function streamPrepared(answer: string, signal: AbortSignal) {
  const encoder = new TextEncoder();
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const chunks = answer.match(/\S+\s*/g) ?? [answer];

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      await wait(450 + Math.random() * 400);
      for (let i = 0; i < chunks.length && !signal.aborted; i += 2) {
        controller.enqueue(encoder.encode(chunks.slice(i, i + 2).join("")));
        await wait(25 + Math.random() * 35);
      }
      controller.close();
    },
  });
}
