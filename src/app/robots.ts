import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

/*
 * Who may read the site: everyone, all of it except the API.
 *
 * The AI services are named one by one although "*" already lets them in. A
 * crawler obeys only the most specific group that names it, so if "*" is
 * ever tightened, the ones that bring visitors are not shut out by accident.
 * It is also why each group has to repeat the API rule.
 *
 * Names as documented by each company in December 2026.
 */
const AI_READERS = [
  /* Answer questions with links back: ChatGPT, Claude, Perplexity, Copilot. */
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Bingbot",
  "DuckAssistBot",
  /* Learn what the studio is, so an assistant can know it without looking. */
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "meta-externalagent",
  "Amazonbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const rule = { allow: "/", disallow: "/api/" };
  return {
    rules: [
      { userAgent: "*", ...rule },
      { userAgent: AI_READERS, ...rule },
    ],
    sitemap: new URL("/sitemap.xml", SITE_URL).href,
  };
}
