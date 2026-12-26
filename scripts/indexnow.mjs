/*
 * Tells Bing, and the search engines that share its feed, which pages have
 * changed, so they come back sooner (indexnow.org). Copilot answers from
 * Bing's index. Google does not take part: it reads the sitemap.
 *
 *   npm run indexnow          pages whose sitemap date is from the last week
 *   npm run indexnow -- --all every page: for the first time, or a redesign
 *
 * Run it after the deploy is live: it reads the live sitemap, not this
 * folder. The key is not a secret. It proves the sender owns the site by
 * also being served from it, as public/<key>.txt.
 */
const SITE = "https://www.gatveon.com";
const KEY = "6f38a38c850c6e2d3464cad7b9e2041f";
const WEEK = 7 * 24 * 60 * 60 * 1000;

const stop = (message) => {
  console.error(message);
  process.exit(1);
};

const keyLocation = `${SITE}/${KEY}.txt`;
const key = await fetch(keyLocation);
if (!key.ok || (await key.text()).trim() !== KEY) {
  stop(`The key is not live yet at ${keyLocation}. Deploy first, then run this again.`);
}

const sitemap = await fetch(`${SITE}/sitemap.xml`);
if (!sitemap.ok) stop(`Could not read the sitemap: ${sitemap.status}`);

const all = process.argv.includes("--all");
const urlList = [...(await sitemap.text()).matchAll(/<url>(.*?)<\/url>/gs)]
  .map(([, entry]) => ({
    url: entry.match(/<loc>(.*?)<\/loc>/)?.[1],
    changed: Date.parse(entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1] ?? ""),
  }))
  .filter(({ url, changed }) => url?.startsWith(SITE) && (all || Date.now() - changed < WEEK))
  .map(({ url }) => url);

if (urlList.length === 0) stop("No page has changed in the last week. Use --all to send every page anyway.");

const sent = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation, urlList }),
});
if (!sent.ok) stop(`IndexNow answered ${sent.status}: ${await sent.text()}`);

console.log(`Sent ${urlList.length} pages (${sent.status}):\n${urlList.join("\n")}`);
