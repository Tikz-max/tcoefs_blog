import { SITE_URL, absoluteUrl, articleUrl, escapeHtml, isoDate, listArticles } from "./_lib/seo.js";
import { CATEGORIES, categorySlug } from "../src/lib/categories.js";

// Every published story, with its last change date and cover image.
export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");

  const stories = await listArticles().catch(() => []);
  const newest = stories.map((a) => isoDate(a.updated_at || a.published_date || a.date)).filter(Boolean).sort().pop();

  const entry = (loc, lastmod, image, title) =>
    `  <url>
    <loc>${escapeHtml(loc)}</loc>${lastmod ? `
    <lastmod>${lastmod}</lastmod>` : ""}${image ? `
    <image:image><image:loc>${escapeHtml(image)}</image:loc>${title ? `<image:title>${escapeHtml(title)}</image:title>` : ""}</image:image>` : ""}
  </url>`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[
  entry(`${SITE_URL}/`, newest),
  ...CATEGORIES.filter((c) => stories.some((a) => categorySlug(a.category) === c.slug)).map((c) => entry(`${SITE_URL}/?topic=${c.slug}`, "")),
  entry(`${SITE_URL}/write-for-us`, ""),
  ...stories.map((a) =>
    entry(
      articleUrl(a),
      isoDate(a.updated_at || a.published_date || a.date),
      a.card_image_url ? absoluteUrl(a.card_image_url) : "",
      a.title,
    ),
  ),
].join("\n")}
</urlset>`;

  return res.status(200).end(xml);
}
