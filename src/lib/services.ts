import { site, whatsappWith } from "@/lib/site";

/**
 * The eight services: the one place their names, copy and answers are set.
 * The Services pages, the About page's list, the sitemap, the structured
 * data and llms.txt all read from here.
 *
 * What may be written here: how the studio works, what its own products and
 * demos really do, and facts with a source linked beside them. Never client
 * names, results, prices or delivery dates that are not ours to promise.
 *
 * Copy may carry links, as "[words](/address)" (see rich-text.ts).
 * Server side only: importing this in a client component would send all of
 * it to the browser.
 */

export type Question = { q: string; a: string };
export type Point = { title: string; body: string };

/** The moving picture at the top of a service's page. */
export type ServiceMedia =
  /** One of the site's clips, over its own first frame. */
  | { kind: "clip"; video: string; poster: string; focus?: string }
  /** A clip with a device from the demos standing in front of it. */
  | { kind: "device"; video: string; poster: string; device: string; alt: string }
  /** Stills cut together on an editing timeline. */
  | { kind: "edit"; stills: string[] };

export type Service = {
  slug: string;
  name: string;
  /** The name as it reads inside a sentence. */
  inline: string;
  /** The page's title in search results; the brand is added after it. */
  title: string;
  description: string;
  /** The date the page's content last really changed. Shown to search
      engines, so change it with the copy, never on its own. */
  updated: string;
  /** One line, for lists. */
  summary: string;
  headline: string;
  /** The direct answer under the headline: what it is, and what we do. */
  answer: string[];
  glance: { label: string; value: string }[];
  builds: Point[];
  fit: { title: string; good: string[]; not: string[] };
  approach: { title: string; points: Point[] };
  proof: {
    title: string;
    body: string[];
    /** A demo's own screen beside the words, if it has one to show. */
    visual?: "console" | "phone" | "both";
    /** "chat" opens the assistant. */
    action: { label: string; href: string } | { label: string; chat: true };
  };
  cost: string[];
  questions: Question[];
  related: string[];
  /** A still for the services list. */
  image: string;
  media: ServiceMedia;
};

export const SERVICES: Service[] = [
  /* ---------------------------------------------------------------- */
  {
    slug: "ai-agents",
    name: "AI Agents",
    inline: "AI agents",
    title: "AI Agent Development Services",
    description:
      "GATVEON builds AI agents that answer customers, qualify leads, take bookings and run routine operations, with a person able to review every step.",
    updated: "2026-12-26",
    summary: "Assistants that answer customers, qualify leads and take bookings, day and night.",
    headline: "AI agents that finish the job",
    answer: [
      "An AI agent is software that completes a task instead of only talking about it. It reads a request, looks up what it needs in your systems, takes the action and keeps a record of what it did.",
      "We build agents for customer support, lead handling, bookings and internal operations. Each one hands over to a person when it reaches the edge of its job.",
    ],
    glance: [
      { label: "Best for", value: "Requests that arrive every day and follow a pattern" },
      { label: "Works with", value: "Your website, WhatsApp, email, calendar, CRM and internal tools" },
      { label: "Priced by", value: "The tasks it handles, the systems it touches and the checks it needs" },
    ],
    builds: [
      {
        title: "Customer support agents",
        body: "Answer questions about orders, opening hours, policies and products from your own information, then pass the conversation to your team, history included, when a person should take over.",
      },
      {
        title: "Lead and sales agents",
        body: "Ask the few questions that show how serious an enquiry is, collect the contact details and put the result in front of your team while the visitor is still interested.",
      },
      {
        title: "Booking agents",
        body: "Check the calendar, offer times, confirm the appointment and handle changes and cancellations, so nobody has to sit by the phone.",
      },
      {
        title: "Operations agents",
        body: "Run the routine steps behind payroll, leave, hiring, approvals or order handling, and stop for a signature wherever your rules ask for one.",
      },
    ],
    fit: {
      title: "When an AI agent makes sense",
      good: [
        "The same kinds of request arrive every day and follow a pattern.",
        "The answers already exist somewhere: a policy, a price list, a calendar, a database.",
        "Slow replies cost you customers, especially in the evening and at weekends.",
      ],
      not: [
        "The task comes up a few times a month. A person will always be cheaper.",
        "One fixed rule covers it, such as copying each form entry into a sheet. That is [automation](/services/automation): it costs less and never guesses.",
        "Nobody can say what the right answer is. An agent needs a clear source of truth before it speaks to customers.",
      ],
    },
    approach: {
      title: "How we build an agent you can trust",
      points: [
        {
          title: "One job first",
          body: "An agent with one clear job is easier to test and easier to trust than one that does everything. We take the task with the most volume, get it right, then add the next.",
        },
        {
          title: "Facts, not freedom",
          body: "The agent answers from your documents and systems. When they don’t hold the answer it says so and hands over, instead of making something up.",
        },
        {
          title: "A line only you can move",
          body: "Refunds, offers, contracts and anything with legal weight can wait for a person’s approval. You decide where that line sits, and you can move it as trust grows.",
        },
        {
          title: "A record of everything",
          body: "Every request, decision and action is kept, so you can always see why the agent did what it did.",
        },
      ],
    },
    proof: {
      title: "Watch agents run an HR department",
      body: [
        "Smart HR is a demo console we built to show agents at work. They run payroll, leave, hiring and approvals, every step is visible, and a person can open and review any decision.",
        "Closer to home, the assistant in the corner of this page is ours too, and [Gati](/products#gati) is the version we make for business websites.",
      ],
      visual: "console",
      action: { label: "Open the Smart HR demo", href: "/products#work" },
    },
    cost: [
      "The price depends on how many tasks the agent handles, how many systems it reads from or writes to, and how costly a wrong answer would be.",
      "An agent that answers questions on a website is a small project. One that changes records in your core systems is a larger one, because it needs permissions, approvals and far more testing. AI models are billed by use, so there is a running cost as well. We talk it through before you commit, and we cap it, so a busy day or a flood of junk messages can’t surprise you.",
    ],
    questions: [
      {
        q: "What is the difference between an AI agent and a chatbot?",
        a: "A chatbot replies. An agent acts: it can look up an order, book a slot, update a record or start an approval, then tell the customer it is done. Many agents have a chat window as their front door, but the work happens behind it.",
      },
      {
        q: "How do you stop an AI agent from giving wrong answers?",
        a: "Three things do most of the work. It answers only from your own information, it hands over when that runs out, and it can only take actions from a list you approve. We test it on real questions before launch, and you can read what it said afterwards. No AI is right every time, which is why the important steps can wait for a person.",
      },
      {
        q: "Can an AI agent work on WhatsApp?",
        a: "Yes. WhatsApp has an official platform for businesses that software can connect to, so the same agent can answer on WhatsApp and on your website. Messages there have to follow WhatsApp’s own rules, and WhatsApp charges for some of them.",
      },
      {
        q: "What do you need from us to build an AI agent?",
        a: "The questions customers really ask, the answers you want given, access to the tools the agent should use, and one person who can decide what it may do alone. A folder of old emails or chats is a great start.",
      },
      {
        q: "Will an AI agent replace our team?",
        a: "It replaces the repetitive part of the day. The conversations that need judgement, patience or a decision still go to your people, who now have time for them.",
      },
    ],
    related: ["automation", "ai-systems", "websites"],
    image: "/images/services/agents.webp",
    media: { kind: "clip", video: "/videos/agents.mp4", poster: "/images/services/agents.webp" },
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "ai-systems",
    name: "AI Systems",
    inline: "AI systems",
    title: "Custom AI Development Services",
    description:
      "Custom AI built on your own data: document search and answers, document processing, prediction and personalised interfaces, designed and built by GATVEON.",
    updated: "2026-12-26",
    summary: "Custom AI built into your workflows, from document processing to smart search.",
    headline: "Custom AI, built on your own data",
    answer: [
      "A custom AI system puts a model to work on information only your business has: contracts, tickets, product data, sales history. It answers questions, reads paperwork, finds the right record or forecasts what comes next, inside the tools your team already uses.",
      "The difference from an [AI agent](/services/ai-agents) is simple. A system gives people an answer. An agent goes on to act on it. Plenty of projects use both.",
    ],
    glance: [
      { label: "Best for", value: "Teams buried in documents, records and reports" },
      { label: "Works with", value: "PDFs, scans, spreadsheets, databases and help desks" },
      { label: "Priced by", value: "The state of the data, the accuracy needed and the systems connected" },
    ],
    builds: [
      {
        title: "Answers from your documents",
        body: "Ask in plain language and get an answer taken from your own files, with the source passage shown so anyone can check it.",
      },
      {
        title: "Document processing",
        body: "Invoices, forms, CVs and contracts read automatically. The fields you need go straight into your system, and anything uncertain is set aside for a person.",
      },
      {
        title: "Smart search",
        body: "Search that understands what people mean, so “time off for a sick parent” finds the policy called Family Care.",
      },
      {
        title: "Prediction",
        body: "Forecasts and risk scores drawn from your own history: demand, late payments, customers about to leave.",
      },
      {
        title: "Personalised interfaces",
        body: "Screens that put the next useful thing first, based on who is looking and what they did last.",
      },
    ],
    fit: {
      title: "When custom AI makes sense",
      good: [
        "The knowledge exists, but finding it takes too long.",
        "People retype the same details from one document into another.",
        "You have a few years of records and a decision that depends on them.",
      ],
      not: [
        "An existing product already does it well. Buying will be cheaper than building, and we will tell you so.",
        "The data doesn’t exist yet. Collecting it comes first.",
        "The result has to be exactly right every time with nobody checking, such as a tax figure. Ordinary [software](/services/software) is the better tool.",
      ],
    },
    approach: {
      title: "How we get to answers people rely on",
      points: [
        {
          title: "The data comes first",
          body: "Messy data hurts an AI project more than the choice of model. We begin with a sample of your real documents or records, the untidy ones included.",
        },
        {
          title: "A test you can read",
          body: "Before building, we write down real questions and their right answers. The system is measured against that list, so progress is a number and not an impression.",
        },
        {
          title: "The smallest model that works",
          body: "Smaller models are faster and cost less on every request. We only move up when the test shows it is needed.",
        },
        {
          title: "Sources on show",
          body: "Answers point to the passage they came from. People trust a system they can check.",
        },
      ],
    },
    proof: {
      title: "There is one on this page",
      body: [
        "The assistant in the corner is a small system of this kind. It knows our services, our process and our products, answers from that and nothing else, and replies in the language you write in.",
        "It passes your details to the team only when you have typed them yourself. We hold the systems we build for clients to the same rule: know a subject well, and be honest about where it ends.",
      ],
      action: { label: "Ask it a question", chat: true },
    },
    cost: [
      "Three things move the price: how much data there is and how tidy it is, how accurate the answers have to be, and how many systems it connects to.",
      "A search tool over one set of clean documents is a small project. Reading thousands of scanned forms in ten layouts is not. Starting with one document type or one team is often the best first stage: it proves the idea on a smaller budget and shows what the full version really needs. Model usage is a running cost, and a well-chosen small model keeps it low.",
    ],
    questions: [
      {
        q: "Do you train a model on our data?",
        a: "When it helps, yes. For a fixed task with many examples, such as sorting thousands of tickets, training on your data works well. For questions about your documents it is usually better to let a model look them up at the moment of asking, an approach called retrieval-augmented generation (RAG). It costs less, it stays current when a document changes, and it can show its source.",
      },
      {
        q: "Will our data be used to train public AI models?",
        a: "That depends on the provider and the plan, so it is settled before anything is built. Paid business plans from the main AI providers don’t train on your data by default, and for the most sensitive work a model can run on servers you control.",
      },
      {
        q: "How accurate will a custom AI system be?",
        a: "It depends on the task, which is why we measure it on your own examples before launch and agree what is good enough. Where a mistake would be expensive, the system flags what it is unsure of and a person decides.",
      },
      {
        q: "How much data do we need?",
        a: "For search and question answering, very little: a few dozen good documents are enough to be useful. Prediction needs history, ideally at least two full cycles of whatever you want to forecast, so about two years for something seasonal.",
      },
      {
        q: "Can it work in languages other than English?",
        a: "Yes. Current models read and write most major languages, including Hindi, Tamil and Malayalam, though quality differs from one to the next. We test with your real text in the languages you need before promising a result.",
      },
    ],
    related: ["ai-agents", "software", "automation"],
    image: "/images/services/ai-systems.webp",
    media: { kind: "clip", video: "/videos/ai%20systems.mp4", poster: "/images/services/ai-systems.webp" },
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "software",
    name: "Software",
    inline: "custom software",
    title: "Custom Software Development Services",
    description:
      "Dashboards, customer portals, internal tools, backends and integrations, designed by GATVEON around how your team works. Fixed price, agreed in writing.",
    updated: "2026-12-26",
    summary: "Dashboards, portals and internal tools shaped around how your team really works.",
    headline: "Custom software, shaped around your team",
    answer: [
      "Custom software is worth building when the way you work is an advantage and off-the-shelf tools keep getting in its way.",
      "We design and build dashboards, customer portals and internal tools, along with the backends, APIs and integrations behind them. You get one system that fits the work, in place of a chain of spreadsheets and logins.",
    ],
    glance: [
      { label: "Best for", value: "Work held together by spreadsheets and copy and paste" },
      { label: "Works with", value: "Payment, accounting, CRM, messaging and sign-in services" },
      { label: "Priced by", value: "Screens, user roles, integrations and the data to bring across" },
    ],
    builds: [
      {
        title: "Operations dashboards",
        body: "Live queues, approvals and reports in one place, so everyone works from the same numbers.",
      },
      {
        title: "Customer and partner portals",
        body: "A signed-in space where people find their orders, documents and invoices without having to email you.",
      },
      {
        title: "Internal tools",
        body: "Small, sharp applications that replace the spreadsheet everyone is afraid to touch.",
      },
      {
        title: "Backends and APIs",
        body: "The part nobody sees: data, permissions, background jobs and a clean way for other software to connect.",
      },
      {
        title: "Integrations",
        body: "Accounting, CRM, payments and messaging joined up, so every fact is typed once.",
      },
    ],
    fit: {
      title: "When custom software makes sense",
      good: [
        "Your process is your own, and it is part of why customers choose you.",
        "Two or more tools hold the same information and never quite agree.",
        "You pay for a large product and use a small corner of it.",
      ],
      not: [
        "A standard product fits with small changes to how you work. Take it. Accounting and email are rarely worth building.",
        "The process still changes every week. Let it settle in a spreadsheet first.",
        "Two tools only need to swap data. That is a small [automation](/services/automation) job.",
      ],
    },
    approach: {
      title: "How we build software people use",
      points: [
        {
          title: "Follow the work",
          body: "We start with how the job is done today, workarounds included. The workarounds usually show what the software has to do.",
        },
        {
          title: "The daily path first",
          body: "Screens used fifty times a day come before settings used twice a year, so the first version already carries real work.",
        },
        {
          title: "Roles and history from day one",
          body: "Who can see, change and approve each thing is part of the design, along with a record of who did what. Both are painful to add later.",
        },
        {
          title: "Moving in is its own step",
          body: "Old records need cleaning and checking before they come across. People trust a new system when its numbers are right on the first morning.",
        },
      ],
    },
    proof: {
      title: "A console you can open and use",
      body: [
        "Smart HR is a demo build of this kind of work: payroll, leave, hiring and approvals in one console, with role-based access and a full audit trail.",
        "It runs in your browser with sample data, so click through it and see how a dense tool can stay calm.",
      ],
      visual: "console",
      action: { label: "Open the Smart HR demo", href: "/products#work" },
    },
    cost: [
      "Different screens and user roles move the price most, then integrations, then how much old data has to come across.",
      "A single internal tool is a small project. A platform with several kinds of user is a large one. Larger systems are planned in stages, so a useful first version can go to work while the rest is being built.",
    ],
    questions: [
      {
        q: "Should we build custom software or buy an existing tool?",
        a: "Buy when the job is the same in every company, such as accounting or email. Build when the way you do it is part of why customers choose you, or when you pay for several tools and people still copy data between them. There is a middle path too: keep the tools you have and build only the missing piece that joins them.",
      },
      {
        q: "Can it connect to the software we already use?",
        a: "Yes, as long as that software has an API or can export its data, which most business tools can. It is worth checking early, because an integration that looks simple can turn out to be the largest part of a project.",
      },
      {
        q: "Can AI be part of it?",
        a: "Yes, where it saves real time: [searching your documents](/services/ai-systems), drafting a reply, reading an invoice, or letting an [agent](/services/ai-agents) run a whole routine. The same team builds both, so AI is designed into the software and not stuck on at the end.",
      },
      {
        q: "How do you handle security and access?",
        a: "Each person sees only what their role allows, important actions are logged, and keys and passwords stay on the server. If your industry has its own rules, as health and finance do, tell us on the first call so they shape the design.",
      },
      {
        q: "What if we need changes after launch?",
        a: "Most software does. We stay on after launch to support and improve it, and new features are scoped with a price and a timeline, the same way as the first build.",
      },
    ],
    related: ["automation", "ai-systems", "design"],
    image: "/images/services/enterprise.webp",
    media: { kind: "clip", video: "/videos/enterprise.mp4", poster: "/images/services/enterprise.webp" },
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "websites",
    name: "Websites",
    inline: "websites",
    title: "Website Design and Development Services",
    description:
      "Marketing sites, web platforms and consoles, designed and built from scratch by GATVEON to load fast, read clearly and be found in search and AI answers.",
    updated: "2026-12-26",
    summary: "Fast, striking websites that turn visitors into real enquiries.",
    headline: "Websites that turn visitors into enquiries",
    answer: [
      "We design and build websites from scratch: marketing sites, web platforms and consoles.",
      "A good business website does three things. It loads before people lose patience, it says plainly what you do, and it makes getting in touch easy. Search engines and AI assistants look for much the same, so that is where the work goes.",
    ],
    glance: [
      { label: "Best for", value: "Brands that need to stand out, and platforms people sign in to" },
      { label: "Works with", value: "Your domain, WhatsApp, forms, payments and analytics" },
      { label: "Priced by", value: "Page designs, motion and 3D, content and integrations" },
    ],
    builds: [
      {
        title: "Marketing websites",
        body: "Your story, services and proof on pages made to be read, shared and found.",
      },
      {
        title: "Landing pages",
        body: "One audience, one offer, one action. Right for a campaign or a launch.",
      },
      {
        title: "Web platforms",
        body: "Sites that do something: accounts, bookings, payments and content that changes with the visitor.",
      },
      {
        title: "Consoles and dashboards",
        body: "Dense, quick interfaces for teams that spend the whole day in them.",
      },
      {
        title: "Motion and 3D",
        body: "Animation and real-time 3D where they help people understand, built so the words always arrive first.",
      },
    ],
    fit: {
      title: "When a custom website makes sense",
      good: [
        "People look you up and compare before they ever call.",
        "Your current site is slow, hard to change or no longer looks like you.",
        "The site has a job to do: quotes, bookings, accounts, payments.",
      ],
      not: [
        "You run a local business and want a professional site online soon, for a small monthly fee. [GatWeb](/products#gatweb), our own website builder, is made for exactly that.",
        "You only need your address and opening hours to show up on Google. A [Google Business Profile](https://business.google.com/en-all/business-profile/) is free and may be enough for now.",
        "You are still deciding what the business is. Settle the offer first, then build the site around it.",
      ],
    },
    approach: {
      title: "How we build a site worth finding",
      points: [
        {
          title: "Words before pixels",
          body: "We settle what each page has to say, and to whom, before designing it. The layout follows the message.",
        },
        {
          title: "Text first, effects second",
          body: "On this site the words are in the page before any script runs, footage waits until the page has loaded, and the heavy 3D is drawn away from the main thread. Someone on a slow phone gets the content straight away, and so does a search engine.",
        },
        {
          title: "Found by search and by AI",
          body: "Clear headings, honest titles, structured data and a plain answer near the top of each page. [Google’s own advice](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) for AI results is the same as for search: useful, original pages that are easy to crawl.",
        },
        {
          title: "Checked on real devices",
          body: "Small phones, large screens, keyboard use and reduced motion are all part of the check before launch.",
        },
      ],
    },
    proof: {
      title: "You are looking at one",
      body: [
        "This site was designed and built by us, from the type and the motion to the 3D shelf on the [Products page](/products) and the assistant in the corner.",
        "Local businesses get the same care in [GatWeb](/products#gatweb), the website builder we run.",
      ],
      action: { label: "See our products", href: "/products" },
    },
    cost: [
      "The price follows the number of different page designs, not the number of pages. Ten pages that share one design cost far less than ten different ones.",
      "How much motion or 3D you want, how ready your words and images are, and what the site connects to make up the rest. Focused websites move quickly. Platforms with accounts and payments take longer and are planned in stages.",
    ],
    questions: [
      {
        q: "Will my website appear in ChatGPT and Google’s AI answers?",
        a: "Nobody can guarantee a place in an AI answer, and it is worth being wary of anyone who does. What a good build can do is remove the reasons to be left out: text that is in the page without scripts, clear answers to real questions, correct titles and structured data, and crawlers that are not blocked. After that, what others say about you counts: reviews, directories and articles.",
      },
      {
        q: "Should I use a website builder or a custom website?",
        a: "Use a builder when you need something good quickly and your needs are common. For a local business, [GatWeb](/products#gatweb) does that for a monthly fee. Go custom when the design has to stand apart, when the site must do something a builder can’t, or when it is the main way people judge you.",
      },
      {
        q: "Can I update the website myself?",
        a: "Yes. Tell us which parts change often, such as prices, news or staff, and those parts can be given a simple editor. The rest stays in code, where it is faster and harder to break.",
      },
      {
        q: "Can you redesign the website I already have?",
        a: "Yes. We look at what already works before changing it, above all the pages people and search engines know. Addresses that have to change are redirected, so you don’t lose the visitors they bring.",
      },
      {
        q: "Can the website have an AI assistant?",
        a: "Yes, like the one on this site. A website with an [AI agent](/services/ai-agents) that answers visitors and captures leads is a popular combination. Small business sites can use [Gati](/products#gati), which is ready made.",
      },
    ],
    related: ["design", "ai-agents", "mobile-apps"],
    image: "/images/services/ai-web.webp",
    media: { kind: "clip", video: "/videos/ai%20web.mp4", poster: "/images/services/ai-web.webp", focus: "62% 50%" },
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "mobile-apps",
    name: "Mobile Apps",
    inline: "mobile apps",
    title: "Mobile App Development for iOS and Android",
    description:
      "GATVEON designs and builds iOS and Android apps: customer apps, companion apps and tools for staff in the field, from first idea to store launch.",
    updated: "2026-12-26",
    summary: "iOS and Android apps people actually keep on their home screen.",
    headline: "iOS and Android apps people keep",
    answer: [
      "We design and build mobile apps for iPhone and Android, from the first idea to the store and beyond.",
      "An app earns its place on a home screen when people open it often and it does something a website can’t: notifications, the camera, location, sensors or work without a signal. If your idea needs none of those, a good mobile website may serve you better.",
    ],
    glance: [
      { label: "Best for", value: "Something people use every week, or every day" },
      { label: "Runs on", value: "iPhone and Android, phones and tablets" },
      { label: "Priced by", value: "Screens, offline use, live data and hardware features" },
    ],
    builds: [
      {
        title: "Customer apps",
        body: "Booking, ordering, loyalty and accounts for people who come back often.",
      },
      {
        title: "Companion apps",
        body: "The phone as a remote control for a device, a vehicle or a service, with live status.",
      },
      {
        title: "Staff and field apps",
        body: "Jobs, checklists, photos and signatures for people who work away from a desk, signal or no signal.",
      },
      {
        title: "Smart features",
        body: "Search that understands a question, a camera that reads a document, an assistant that saves ten taps.",
      },
    ],
    fit: {
      title: "When an app makes sense",
      good: [
        "Customers or staff would open it at least once a week.",
        "It needs notifications, the camera, location, Bluetooth or offline use.",
        "People already use your service and would like it closer to hand.",
      ],
      not: [
        "People will use it once. A web page has nothing to install.",
        "You want to test an idea cheaply. Start on the web and learn there.",
        "It is mostly reading. A fast [website](/services/websites) reaches more people.",
      ],
    },
    approach: {
      title: "How we build apps that stay installed",
      points: [
        {
          title: "In the hand early",
          body: "A clickable version on a real phone shows problems no document can, while they are still cheap to fix.",
        },
        {
          title: "One thumb, one glance",
          body: "The main actions sit where a thumb reaches, and the number that matters can be read at arm’s length.",
        },
        {
          title: "Ready for no signal",
          body: "The app shows what it knows, keeps what people type and catches up when the connection returns.",
        },
        {
          title: "The stores are a step",
          body: "Apple and Google review apps before release. Apple [typically clears 90% within 48 hours](https://developer.apple.com/distribute/app-review/), while Google says [some reviews take seven days or longer](https://support.google.com/googleplay/android-developer/answer/9859751), so we plan the launch around them.",
        },
      ],
    },
    proof: {
      title: "A car in your pocket",
      body: [
        "Veloce is a demo build of a companion app for electric cars: live battery data, smart charging, remote climate and locks, and a 3D model of the car drawn in real time.",
        "It was made to be read at a glance and used with one hand, and you can try it right in your browser.",
      ],
      visual: "phone",
      action: { label: "Open the Veloce demo", href: "/products#work" },
    },
    cost: [
      "The number of screens matters less than what happens behind them. Live data, offline use, payments and talking to hardware each add design and testing, and so does supporting a wide range of phones.",
      "The stores charge you directly as well: [Apple’s developer programme](https://developer.apple.com/programs/enroll/) is US$99 a year, and [Google Play](https://support.google.com/googleplay/android-developer/answer/6112435) is US$25 once.",
    ],
    questions: [
      {
        q: "Should we launch on iPhone or Android first?",
        a: "Look at your customers. In [India](https://gs.statcounter.com/os-market-share/mobile/india) about 95% of mobile use is on Android; in the [United States](https://gs.statcounter.com/os-market-share/mobile/united-states-of-america) iPhone leads with about 57% (StatCounter, November 2026). If your audience is mixed, launching on both is usually worth it.",
      },
      {
        q: "Do we need an app or a website?",
        a: "If people will use it often, or it needs the phone’s own features, build the app. If they will find you through search, visit now and then or mostly read, build the website. Starting with the website and adding an app once regulars ask for one is a sound plan too.",
      },
      {
        q: "Who publishes the app?",
        a: "We prepare it and take it through review on the App Store and Google Play. The developer accounts are best opened in your company’s name, so the listing stays in your hands.",
      },
      {
        q: "What does an app cost to run after launch?",
        a: "Store fees, hosting for whatever the app talks to, and regular updates. Apple and Google change their systems every year, and an app that stands still slowly stops working well. We can look after that for you.",
      },
      {
        q: "Can the app work without internet?",
        a: "The parts that matter most can: reading saved information, filling in forms, taking photos. The app keeps the changes and sends them when the connection is back. It has to be designed in from the start, so mention it on the first call.",
      },
    ],
    related: ["design", "software", "ai-agents"],
    image: "/images/services/mobile.webp",
    media: { kind: "clip", video: "/videos/mobile.mp4", poster: "/images/services/mobile.webp", focus: "46% 50%" },
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "automation",
    name: "Automation",
    inline: "automation",
    title: "Business Process Automation Services",
    description:
      "GATVEON connects the tools you already use and takes repetitive work off your team: leads, invoices, reports, reminders and approvals, with or without AI.",
    updated: "2026-12-26",
    summary: "Your tools connected and the repetitive work taken off your plate.",
    headline: "Automation for work nobody should do by hand",
    answer: [
      "Automation connects the tools you already have, so information moves between them without anyone copying it.",
      "We build the flows behind new leads, invoices, reports, reminders and approvals, and we keep them simple: plain rules where rules are enough, and AI only for the steps that need judgement.",
    ],
    glance: [
      { label: "Best for", value: "Small tasks repeated many times a day" },
      { label: "Works with", value: "Email, spreadsheets, WhatsApp, CRM, accounting and forms" },
      { label: "Priced by", value: "The number of flows, tools connected and exceptions to handle" },
    ],
    builds: [
      {
        title: "Lead handling",
        body: "Every enquiry from your site, your ads or WhatsApp lands in one list, gets a first reply and reaches the right person.",
      },
      {
        title: "Invoices and payments",
        body: "Invoices raised from finished work, reminders sent on time, payments matched to the right customer.",
      },
      {
        title: "Reports",
        body: "The weekly numbers collected, checked and sent, with nobody building a spreadsheet on Monday morning.",
      },
      {
        title: "Approvals",
        body: "Leave, expenses and purchases sent to the right manager, with a nudge when they sit too long and a record of the answer.",
      },
      {
        title: "Onboarding",
        body: "Accounts, documents and first-week tasks set up as soon as someone joins, whether that is a customer or a colleague.",
      },
    ],
    fit: {
      title: "When automation makes sense",
      good: [
        "Someone copies data between two screens every day.",
        "Things go missing when one person is on leave.",
        "The steps are clear enough to write on a single page.",
      ],
      not: [
        "The process is different every time. Agree on the process first, then automate it.",
        "It takes ten minutes a month. Leave it alone.",
        "Your tools have no way to share data. [Custom software](/services/software) may be the real answer.",
      ],
    },
    approach: {
      title: "How we build flows that keep running",
      points: [
        {
          title: "Count before building",
          body: "The best candidates are rarely the big annual jobs. They are the two-minute ones that happen fifty times a day.",
        },
        {
          title: "Rules first, AI where it helps",
          body: "A fixed rule is cheaper, faster and does the same thing every time. AI earns its place when the input is messy: reading an email, sorting a request, summarising a call.",
        },
        {
          title: "Failures you can see",
          body: "Connections break, passwords expire and tools change. A good flow tells a person when something is stuck instead of losing it quietly.",
        },
        {
          title: "Decisions stay with people",
          body: "Automation prepares the work. Refunds, hiring and anything that touches someone’s pay still wait for a human yes.",
        },
      ],
    },
    proof: {
      title: "A shop owner’s inbox is WhatsApp",
      body: [
        "When someone fills in a contact form on a site made with [GatWeb](/products#gatweb), our website builder, the message arrives in the owner’s WhatsApp, because that is the app they already check all day. Good automation goes to where people are and adds nothing new to learn.",
        "For the bigger version, our Smart HR demo runs payroll, leave, hiring and approvals as connected workflows.",
      ],
      action: { label: "See both", href: "/products" },
    },
    cost: [
      "One flow between two tools with no exceptions is a small project. Exceptions are what add to it: the order with two addresses, the invoice without a number.",
      "We list them with you first, because they decide both the price and whether people trust the result. Some tools also charge extra for the access automation needs, so it is worth checking your current plans.",
    ],
    questions: [
      {
        q: "What should we automate first?",
        a: "Something frequent, dull and easy to check. Multiply the minutes a task takes by how often it happens in a month, and start at the top of that list. A quick win there pays for the next one and wins the team over.",
      },
      {
        q: "What is the difference between automation and an AI agent?",
        a: "Automation follows steps you have written down. An [AI agent](/services/ai-agents) works out the steps itself from a goal. Automation is cheaper and more predictable; an agent copes with requests nobody planned for. Many good setups use automation for the routine and an agent where people write in their own words.",
      },
      {
        q: "Do we have to change the tools we use?",
        a: "Usually not. Most business tools can be connected as they are. If one of them can’t share its data, we will tell you before you spend money around it.",
      },
      {
        q: "What happens when an automation breaks?",
        a: "It should stop, keep the data safe and tell someone. We build that in from the start, so a failed step can be fixed and run again without anything being lost or sent twice.",
      },
    ],
    related: ["ai-agents", "software", "ai-systems"],
    image: "/images/services/automation.webp",
    media: { kind: "clip", video: "/videos/lens.mp4", poster: "/images/services/automation.webp", focus: "58% 50%" },
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "design",
    name: "Design",
    inline: "design",
    title: "UI/UX and Brand Design Services",
    description:
      "Brand identity, UI/UX and product design from the same team that writes the code, so the design you approve is the product your customers get.",
    updated: "2026-12-26",
    summary: "Brand, UI and UX that make your business look as good as it is.",
    headline: "Brand, UI and UX design from the people who build it",
    answer: [
      "We design brands, websites, apps and dashboards: identity, user flows, finished screens and the graphics around them.",
      "The same team writes the code, so a design is never a picture that falls apart in development. What you approve is what gets built.",
    ],
    glance: [
      { label: "Best for", value: "New products, rebrands and tools people find hard to use" },
      { label: "Covers", value: "Brand identity, UI and UX, product design and graphics" },
      { label: "Priced by", value: "The number of screens, the depth of the brand work and the formats needed" },
    ],
    builds: [
      {
        title: "Brand identity",
        body: "Logo, colour, type and the rules that keep them consistent, from a phone screen to a shop sign.",
      },
      {
        title: "UI and UX design",
        body: "User flows and finished screens for websites, apps and dashboards, including the empty, loading and error states that usually get forgotten.",
      },
      {
        title: "Product design",
        body: "Working out what the product should do, and in what order, before anyone writes code.",
      },
      {
        title: "Design systems",
        body: "Buttons, forms, tables and spacing defined once, so every new screen is quick to make and still looks like yours.",
      },
      {
        title: "Graphics",
        body: "Social posts, ads and presentations in the same visual language.",
      },
    ],
    fit: {
      title: "When to bring in a designer",
      good: [
        "People like your product once they understand it, and too few get that far.",
        "Your brand looks different on every screen and document.",
        "You are about to build something and would rather change your mind on paper.",
      ],
      not: [
        "You need one banner by tonight. A ready-made design will be faster.",
        "You want a copy of a competitor’s site. It will remind people of them, not of you.",
        "The real problem is the offer, the price or the service. Design makes a good offer clear. It can’t replace one.",
      ],
    },
    approach: {
      title: "How we design for real use",
      points: [
        {
          title: "Start from the decision",
          body: "Every screen exists so someone can decide or do one thing. We agree on that first and design everything else to stay out of its way.",
        },
        {
          title: "Real words, real data",
          body: "Layouts look perfect with three-word titles. We design with your real names, prices and longest headings, because that is where designs break.",
        },
        {
          title: "Readable for everyone",
          body: "Strong contrast, comfortable tap targets, keyboard use and reduced motion are part of the design, not a later fix.",
        },
        {
          title: "Judged on the device",
          body: "A screen that looks generous on a large monitor can feel cramped on a phone, so we review the work where people will use it.",
        },
      ],
    },
    proof: {
      title: "Two opposite problems",
      body: [
        "Smart HR is a dense console for a team that sits at it all day. Veloce is a phone app meant to be read at a glance and used with one hand.",
        "We designed and built both as demo pieces, and you can use them in your browser.",
      ],
      visual: "both",
      action: { label: "Try both demos", href: "/products#work" },
    },
    cost: [
      "The price follows the number of different screens and how many states each one has, then how deep the brand work goes.",
      "A brand identity on its own is a smaller project than a brand with a product behind it. When we build the product as well, design and development share one scope, one price and one timeline.",
    ],
    questions: [
      {
        q: "What is the difference between UI and UX design?",
        a: "UX is how it works: what happens first, what a person has to think about, where they get stuck. UI is how it looks and feels on screen: type, colour, spacing, buttons. They are done together, because a beautiful screen in the wrong order still loses people.",
      },
      {
        q: "Can we hire you for design only?",
        a: "Yes. Your own developers can build from our files. We draw every state, name the sizes and colours, and answer their questions along the way.",
      },
      {
        q: "Can you work with our existing brand?",
        a: "Yes. We start from the logo, colours and typefaces you have, tidy up what is inconsistent and extend them to the new product. A full rebrand only makes sense when the old one no longer tells the truth about the business.",
      },
      {
        q: "What do you need from us to start a design project?",
        a: "Any brand files you have, two or three products you admire and one you can’t stand, and a conversation with someone who talks to your customers every day. The last one is worth the most.",
      },
    ],
    related: ["websites", "mobile-apps", "video-editing"],
    image: "/images/services/design.webp",
    media: {
      kind: "device",
      video: "/videos/hero-1280.mp4",
      poster: "/images/hero-poster.webp",
      device: "/images/demos/veloce-floating.webp",
      alt: "Veloce, a demo app designed by GATVEON, showing a red electric car, its range and its battery level",
    },
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "video-editing",
    name: "Video Editing",
    inline: "video editing",
    title: "Video Editing Services for Ads, Reels and Launches",
    description:
      "GATVEON edits ads, reels, product films and launch videos, adds motion graphics and captions, and cuts a version for every platform you post on.",
    updated: "2026-12-26",
    summary: "Clean, punchy edits for ads, reels and product launches.",
    headline: "Video editing for ads, reels and launches",
    answer: [
      "We turn the footage you have into finished videos: ads, reels, product films, launch videos and motion graphics.",
      "The first seconds decide whether anyone watches the rest, so that is where an edit starts. Each version is cut for the place it will be seen, with captions for everyone watching on mute.",
    ],
    glance: [
      { label: "Best for", value: "Brands with footage and no time to cut it" },
      { label: "Formats", value: "Vertical, square and widescreen, with captions" },
      { label: "Priced by", value: "The amount of footage, finished length, versions and motion graphics" },
    ],
    builds: [
      {
        title: "Reels and social videos",
        body: "Short vertical cuts with a clear first second, captions and a reason to keep watching.",
      },
      {
        title: "Ads",
        body: "One message in several lengths and openings, so you can see which one people stop for.",
      },
      {
        title: "Product and promo videos",
        body: "What it does, who it is for and what to do next, in as little time as that takes.",
      },
      {
        title: "Motion graphics",
        body: "Titles, logo animation, diagrams and screen walkthroughs for the things a camera can’t show.",
      },
    ],
    fit: {
      title: "When to bring in an editor",
      good: [
        "You have footage from a shoot, an event or a phone, and it is still sitting on a drive.",
        "You post often and want every video to look like the same brand.",
        "You are launching something and the film has to match the product.",
      ],
      not: [
        "You need a film crew. Editing starts once there is footage, though motion graphics need none.",
        "It is a quick clip for today’s story. The editor on your phone is fine.",
        "You want the whole speech online, uncut. Upload it as it is and let us make the highlights.",
      ],
    },
    approach: {
      title: "How we cut for attention",
      points: [
        {
          title: "Decide what it has to do",
          body: "Views, sign-ups and explanations need three different edits. We settle which one it is before cutting anything.",
        },
        {
          title: "Win the first three seconds",
          body: "The strongest shot or the clearest promise goes first. The logo can wait.",
        },
        {
          title: "Works on mute",
          body: "If it makes sense without sound, sound makes it better. Captions are designed in, not added at the end.",
        },
        {
          title: "One shoot, many cuts",
          body: "A single good recording can become a long version, a handful of short ones and a set of stills. Planning that first saves editing it twice.",
        },
      ],
    },
    proof: {
      title: "The moving pictures on this site",
      body: [
        "Every clip on this site is compressed to a fraction of its original size and held back until the page has loaded, so it plays smoothly and nobody waits for it.",
        "For samples of finished edits, ask us and we will go through them on a call.",
      ],
      action: {
        label: "Ask for samples",
        href: whatsappWith(`Hi ${site.name}, I'd like to see samples of your video editing.`),
      },
    },
    cost: [
      "An edit is priced by the work in it: how much footage there is to go through, how long the finished piece is, how many versions you need and whether it has motion graphics.",
      "If you post regularly, a set is worth planning together. The style is designed once and every video after it starts from there.",
    ],
    questions: [
      {
        q: "What should I send you?",
        a: "The original files, not copies from a chat app, because messaging apps compress video heavily. Add your logo, any music you have the rights to, and one or two videos whose style you like.",
      },
      {
        q: "How long should my video be?",
        a: "As short as the message allows. As a starting point: 15 to 30 seconds for an ad or a reel, around a minute for a product film, and longer only when people are already interested enough to want detail.",
      },
      {
        q: "Can one video work on every platform?",
        a: "One edit can, one file can’t. We cut versions from the same edit: vertical for reels and stories, square for feeds, widescreen for YouTube and your website. Each is reframed by hand so nothing important is cropped.",
      },
      {
        q: "Can we use any song we like?",
        a: "Only music you have the right to use. A track that is fine in a personal post is often not cleared for ads or business accounts, and a platform can mute the video or take it down. Licensed and royalty-free libraries are the safe choice.",
      },
    ],
    related: ["design", "websites", "mobile-apps"],
    image: "/images/services/edit-timeline.webp",
    media: {
      kind: "edit",
      stills: [
        "/images/about/hero-poster.webp",
        "/images/services/automation.webp",
        "/images/services/mobile.webp",
        "/images/services/agents.webp",
        "/images/services/enterprise.webp",
      ],
    },
  },
];

export const servicePath = (slug: string) => `/services/${slug}`;

export const getService = (slug: string) => SERVICES.find((service) => service.slug === slug);

/** How every project runs, whatever the service: the four steps the About
    page names, with what the client gets at each. */
export const PROCESS: Point[] = [
  {
    title: "Listen",
    body: "A short discovery call about your goals, your customers and your numbers. You don’t need to prepare anything.",
  },
  {
    title: "Shape",
    body: "A written scope: what will be built, the milestones, one fixed price and a timeline. Design follows, shared with you at every step.",
  },
  {
    title: "Build",
    body: "Clean, fast engineering for web, mobile and AI, with regular check-ins, tested on real devices.",
  },
  {
    title: "Grow",
    body: "We launch with you, then stay on to support, measure, improve and build what comes next.",
  },
];
