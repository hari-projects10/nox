/**
 * GatWeb, shown on the Products page as a shelf of twelve hardcovers: one
 * feature per book, three per category. The features and their wording come
 * from GatWeb's own site (gatweb.gatveon.com). A volume's colours paint its
 * cover, spine and board edges; `ink` is the cover's type colour.
 */

export type Volume = {
  title: string;
  category: string;
  note: string;
  cover: string;
  spine: string;
  ink: string;
};

export type Shelf = {
  id: "gatweb";
  name: string;
  /** Its place among GATVEON's products. */
  number: string;
  /** The product's real logo, and where it lives. */
  logo: { src: string; width: number; height: number };
  url: string;
  /** "Line one" / "Before the click icon" [click] "After it". */
  headline: [string, string, string];
  subline: string;
  cta: string;
  categories: string[];
  volumes: Volume[];
};

type Palette = Pick<Volume, "cover" | "spine" | "ink">;

const P: Palette[] = [
  { cover: "#ecebe6", spine: "#cfccc4", ink: "#1a1a1a" },
  { cover: "#f26b1d", spine: "#c9520f", ink: "#141414" },
  { cover: "#efe6d4", spine: "#1f4fd6", ink: "#1f4fd6" },
  { cover: "#1f4a3a", spine: "#163629", ink: "#efe6d4" },
  { cover: "#c9b8ee", spine: "#a995d8", ink: "#141414" },
  { cover: "#1d4fd6", spine: "#153ba3", ink: "#f4f1ea" },
  { cover: "#f0491f", spine: "#c23612", ink: "#141414" },
  { cover: "#b9b7b2", spine: "#8f8d88", ink: "#141414" },
  { cover: "#ec3d8c", spine: "#bf2a6c", ink: "#ffe066" },
  { cover: "#121212", spine: "#000000", ink: "#d7ff3a" },
  { cover: "#f4f0e6", spine: "#d8d2c3", ink: "#d62b20" },
  { cover: "#f5e72d", spine: "#d6c61b", ink: "#141414" },
];

const vol = (title: string, category: string, note: string, palette: Palette): Volume => ({
  title,
  category,
  note,
  ...palette,
});

export const GATWEB: Shelf = {
  id: "gatweb",
  name: "GatWeb",
  number: "01",
  /* The GatWeb site's own wordmark (near-black, for light backgrounds). */
  logo: { src: "/brand/gatweb-logo-dark.svg", width: 2416, height: 380 },
  url: "https://gatweb.gatveon.com",
  headline: ["Your Business Online,", "in One", "Click."],
  subline:
    "GatWeb is our website builder for local businesses. Pick a look, add your details, and we put a professional website online for you.",
  cta: "Build my website",
  categories: ["Design", "Simple", "Customers", "Launch"],
  volumes: [
    vol("Pick a Look", "Design", "Browse designs made for your kind of business, try your own colours and fonts, and see it on a phone before you choose.", P[0]),
    vol("Add Your Details", "Simple", "Type your name, prices, timings and photos into simple boxes. Your website changes as you type.", P[1]),
    vol("WhatsApp in One Tap", "Customers", "A WhatsApp button on every page, and contact forms that arrive in your WhatsApp. No enquiry gets lost.", P[2]),
    vol("We Take It Live", "Launch", "Choose your web address and send it to us. We check every detail and put your website online for you.", P[3]),
    vol("Made for Phones", "Design", "Every design is made for phones first and looks just as good on tablets and computers.", P[4]),
    vol("Photos Included", "Simple", "No photos yet? Start with our library of professional photos and swap in your own whenever you like.", P[5]),
    vol("Tap to Call", "Customers", "Your number is one tap away on every page, with your opening hours right beside it.", P[6]),
    vol("Ready for Google", "Launch", "Choose how your business appears in Google search, with a live preview as you type.", P[7]),
    vol("Your Colours", "Design", "Pick your brand colour, or let us take it from your logo automatically.", P[8]),
    vol("Help with Words", "Simple", "Not sure what to write? Get ready-made headlines and descriptions for your kind of business.", P[9]),
    vol("Directions to Your Door", "Customers", "Your address opens Google Maps, so customers find you without calling to ask the way.", P[10]),
    vol("Change Anything", "Launch", "Update prices, photos and hours in seconds, or switch designs and keep everything you typed.", P[11]),
  ],
};
