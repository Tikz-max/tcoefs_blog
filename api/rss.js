import { SITE_URL, absoluteUrl, articleUrl, isoDate, listArticles } from "./_lib/seo.js";

const xml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const rfc822 = (value) => {
  const iso = isoDate(value);
  return iso ? new Date(iso).toUTCString() : new Date().toUTCString();
};

const imageType = (url) =>
  /\.webp(\?|$)/i.test(url) ? "image/webp" : /\.png(\?|$)/i.test(url) ? "image/png" : "image/jpeg";

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");

  const articles = (await listArticles().catch(() => [])).slice(0, 50);

  const items = articles
    .map((a) => {
      const link = articleUrl(a);
      const image = a.card_image_url ? absoluteUrl(a.card_image_url) : "";
      return `    <item>
      <title>${xml(a.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(a.published_date || a.date)}</pubDate>
      <category>${xml(a.category || "News")}</category>
      <description>${xml(a.excerpt)}</description>${image ? `\n      <enclosure url="${xml(image)}" type="${imageType(image)}" length="0" />` : ""}
    </item>`;
    })
    .join("\n");

  return res.status(200).end(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TCoEFS Blog</title>
    <link>${SITE_URL}</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>News, research and training updates from the TETFund Centre of Excellence in Food Security, University of Jos.</description>
    <language>en-NG</language>
${items}
  </channel>
</rss>`);
}
