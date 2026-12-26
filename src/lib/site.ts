export const site = {
  name: "GATVEON",
  /* Where the studio is. Always said together with working worldwide, so that
     being in Kerala never reads as working only there. */
  place: { name: "Kerala, India", region: "Kerala", country: "IN" },
  /* What the studio is, in two sentences: used wherever a machine or a reader
     asks, so search engines and AI assistants always hear the same answer. */
  definition:
    "GATVEON is an independent design and engineering studio based in Kerala, India, working with clients worldwide. It builds AI agents, AI systems, custom software, websites and mobile apps, and takes care of automation, design and video editing.",
  /* The studio's public profiles (LinkedIn, Instagram, GitHub, Clutch and so
     on), as full addresses. They go into the structured data, which is how a
     search engine knows that the profile and this site are the same studio. */
  profiles: [] as string[],
  hero: {
    headline: "Architecting the Digital Frontier.",
    /* Says what the studio is, by name: the first sentence of the home page
       is the one most often quoted. */
    subheadline:
      "GATVEON is a design and engineering studio based in Kerala, India, building AI agents, software, websites and apps for ambitious brands worldwide.",
    /* Plain-language list of what we build, set as an index line under the
       headline so a first-time visitor knows the offer at a glance. `slide`
       is the capability (sections/capabilities.tsx) each one opens on;
       without a slide of its own, a service opens its page. */
    offer: [
      { label: "AI Agents", slide: "agents", href: "/services/ai-agents" },
      { label: "AI Systems", slide: "ai-systems", href: "/services/ai-systems" },
      { label: "Software", slide: "enterprise", href: "/services/software" },
      { label: "Websites", slide: "ai-web", href: "/services/websites" },
      { label: "Mobile Apps", slide: "mobile", href: "/services/mobile-apps" },
      { label: "Automation", slide: null, href: "/services/automation" },
      { label: "Design", slide: null, href: "/services/design" },
      { label: "Video Editing", slide: null, href: "/services/video-editing" },
    ],
  },
  /* The studio's public inbox (Zoho Mail). Used by the footer, the assistant
     and every "email us" fallback. */
  contact: {
    email: "contact@gatveon.com",
    cta: "Contact Us",
    /* WhatsApp Business. `link` opens a chat with the studio; `start` also
       fills in a first line, so a visitor only has to press send. */
    whatsapp: {
      display: "+91 94005 22846",
      link: "https://wa.me/919400522846",
      start: `https://wa.me/919400522846?text=${encodeURIComponent("Hi GATVEON, I'd like to talk about a project.")}`,
    },
  },
  /* About leads on the home page. Away from home the bar also offers Home
     first, and the page being read moves to the end, marked as such.
     `home` is where a link goes on the home page itself: Services is the
     stage there, and its own page everywhere else. */
  nav: [
    { label: "About", href: "/about", home: null },
    { label: "Services", href: "/services", home: "#services" },
    { label: "Products", href: "/products", home: null },
    // { label: "Studio", href: "/studio" },
  ],
} as const;

/** A WhatsApp chat with the studio, its first line already written. */
export const whatsappWith = (text: string) => `${site.contact.whatsapp.link}?text=${encodeURIComponent(text)}`;

/** Signature easing, matching --ease-out-expo in globals.css. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/** Matches --ease-in-out-quint in globals.css. */
export const EASE_IN_OUT_QUINT = [0.83, 0, 0.17, 1] as const;

/**
 * For footage used as moving imagery, not as a video: opts out of every
 * native media affordance (picture-in-picture, casting, the controls strip
 * and its overflow menu), so nothing ever offers to play, pause or pop it
 * out. The CSS side of this lives under "Ambient video" in globals.css.
 */
export const AMBIENT_VIDEO = {
  controls: false,
  disablePictureInPicture: true,
  disableRemotePlayback: true,
  controlsList: "nodownload nofullscreen noremoteplayback noplaybackrate",
  "x-webkit-airplay": "deny",
  tabIndex: -1,
} as const;
