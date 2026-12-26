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

/* A light series in four cloths, all set in dark violet ink: pearl white,
   pale lilac, soft grey, and the site's lavender (it reads as #c3b0e1 under
   the shelf's light, the same as the footer's grass). Kept light so the
   shelf frames the headline instead of crowding it, and anything drawn over
   a book (the menu, the product tabs) stays easy to read. */
const PEARL: Palette = { cover: "#faf9fd", spine: "#e2deef", ink: "#241d3f" };
const LILAC: Palette = { cover: "#ebe4fb", spine: "#cfc3ef", ink: "#241d3f" };
const GREY: Palette = { cover: "#e6e5ec", spine: "#c6c4d1", ink: "#1d1b27" };
const LAVENDER: Palette = { cover: "#cab2f3", spine: "#ac90e6", ink: "#1b1533" };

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
    vol("Pick a Look", "Design", "Browse designs made for your kind of business, try your own colours and fonts, and see it on a phone before you choose.", PEARL),
    vol("Add Your Details", "Simple", "Type your name, prices, timings and photos into simple boxes. Your website changes as you type.", LAVENDER),
    vol("WhatsApp in One Tap", "Customers", "A WhatsApp button on every page, and contact forms that arrive in your WhatsApp. No enquiry gets lost.", LILAC),
    vol("We Take It Live", "Launch", "Choose your web address and send it to us. We check every detail and put your website online for you.", GREY),
    vol("Made for Phones", "Design", "Every design is made for phones first and looks just as good on tablets and computers.", LAVENDER),
    vol("Photos Included", "Simple", "No photos yet? Start with our library of professional photos and swap in your own whenever you like.", PEARL),
    vol("Tap to Call", "Customers", "Your number is one tap away on every page, with your opening hours right beside it.", GREY),
    vol("Ready for Google", "Launch", "Choose how your business appears in Google search, with a live preview as you type.", LILAC),
    vol("Your Colours", "Design", "Pick your brand colour, or let us take it from your logo automatically.", GREY),
    vol("Help with Words", "Simple", "Not sure what to write? Get ready-made headlines and descriptions for your kind of business.", LILAC),
    vol("Directions to Your Door", "Customers", "Your address opens Google Maps, so customers find you without calling to ask the way.", PEARL),
    vol("Change Anything", "Launch", "Update prices, photos and hours in seconds, or switch designs and keep everything you typed.", LAVENDER),
  ],
};

/**
 * GatWeb's plans, in rupees a month, as shown on gatweb.gatveon.com/pricing.
 * They are quoted on the Products page, in its search description and in the
 * structured data, so change them here whenever they change over there.
 */
export const GATWEB_PLANS = [
  { name: "Starter", monthly: 299 },
  { name: "Business", monthly: 699 },
  { name: "Premium", monthly: 999 },
] as const;

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export const GATI_SUMMARY =
  "Gati is an AI assistant for business websites. It answers customers day and night from the details the business gives it, and sends anything it can’t answer to the owner’s WhatsApp.";
