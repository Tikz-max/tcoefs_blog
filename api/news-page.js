import {
  SITE_URL,
  appShell,
  articleUrl,
  absoluteUrl,
  cleanHtml,
  clip,
  escapeHtml,
  findArticle,
  isoDate,
  levelHeadings,
  ldJson,
  organization,
  postingLd,
  preloadImage,
  prerender,
  storyDateLabel,
  storyListHtml,
  summaryOf,
  website,
} from "./_lib/seo.js";
import { notFoundPage } from "./_lib/not-found.js";
import { COVER_SIZES } from "../src/lib/image.js";
import { pageTitle } from "../src/lib/titles.js";

// The app needs the story, not which editor's account saved it.
const publicFields = (story) => {
  const copy = { ...story };
  delete copy.created_by;
  delete copy.updated_by;
  return copy;
};

// Serve the real single-page app with this story's title, description,
// social-card tags and schema.org data in <head>, and the full story as plain
// HTML inside the app's root for crawlers that do not run JavaScript.
export default async function handler(req, res) {
  const articleId = req.query.id;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");

  if (!articleId) return res.status(400).end("Missing story id");

  let article;
  let list = [];
  try {
    ({ article, list } = await findArticle(articleId));
  } catch {
    return res.status(500).end("Failed to load the story");
  }
  if (!article) return notFoundPage(req, res);

  // Old links (/news/news13, /news/5) move permanently to the readable address.
  if (article.slug && articleId !== article.slug) {
    res.setHeader("Location", `/news/${encodeURIComponent(article.slug)}`);
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(301).end();
  }

  const url = articleUrl(article);
  const description = clip(article.excerpt || article.content || "");
  const image = absoluteUrl(article.card_image_url || article.image_url);
  const published = isoDate(article.published_date || article.date || article.created_at);
  const modified = isoDate(article.updated_at) || published;
  const others = list.filter((a) => String(a.id) !== String(article.id)).slice(0, 6);
  const tags = Array.isArray(article.tags) ? article.tags : [];

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      website,
      { "@type": "Blog", "@id": `${SITE_URL}/#blog`, url: `${SITE_URL}/`, name: "TCoEFS Blog", publisher: { "@id": organization["@id"] } },
      postingLd(article),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "TCoEFS", item: "https://www.tcoefs-unijos.org/" },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  const extraHead = [
    published && `<meta property="article:published_time" content="${escapeHtml(published)}" />`,
    modified && `<meta property="article:modified_time" content="${escapeHtml(modified)}" />`,
    article.category && `<meta property="article:section" content="${escapeHtml(article.category)}" />`,
    ...tags.map((t) => `<meta property="article:tag" content="${escapeHtml(t)}" />`),
    article.author && `<meta name="author" content="${escapeHtml(article.author)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    ldJson(graph),
  ]
    .filter(Boolean)
    .join("\n    ");

  const body = prerender(`
<article>
  <p><a href="${SITE_URL}/">TCoEFS Blog</a> › ${escapeHtml(article.category || "News")}</p>
  <h1>${escapeHtml(article.title)}</h1>
  <p>${published ? `<time datetime="${published}">${escapeHtml(storyDateLabel(article))}</time>` : ""}${article.author ? ` · By ${escapeHtml(article.author)}${article.author_role ? `, ${escapeHtml(article.author_role)}` : ""}` : " · TETFund Centre of Excellence in Food Security, University of Jos"}${article.read_time ? ` · ${escapeHtml(article.read_time)}` : ""}</p>
  ${article.excerpt ? `<p><strong>${escapeHtml(stripTags(article.excerpt))}</strong></p>` : ""}
  ${article.card_image_url ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(article.image_caption || article.title)}" />` : ""}
  ${levelHeadings(cleanHtml(article.content || ""))}
  ${tags.length ? `<p>Topics: ${tags.map((t) => `<a href="${SITE_URL}/?tag=${encodeURIComponent(t)}">${escapeHtml(t)}</a>`).join(", ")}</p>` : ""}
</article>
${others.length ? `<section><h2>More stories on food security in Nigeria</h2>${storyListHtml(others)}</section>` : ""}`);

  const shell = await appShell(req, {
    title: pageTitle(article.title),
    description,
    url,
    image,
    type: "article",
    extraHead: `${preloadImage(article.card_image_url, COVER_SIZES)}\n    ${extraHead}`,
    body,
    data: { article: publicFields(article), list: list.map(summaryOf) },
  });
  if (shell) return res.status(200).end(shell);

  // The app shell could not be fetched: a complete page on its own.
  return res.status(200).end(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(pageTitle(article.title))}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(article.title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    ${extraHead}
    <style>body{margin:0;font-family:system-ui,sans-serif;line-height:1.6;color:#14201a}.seo-prerender{max-width:46rem;margin:0 auto;padding:2rem 1.25rem}img{max-width:100%;height:auto}a{color:#0a6b3e}</style>
  </head>
  <body>${body}</body>
</html>`);
}

function stripTags(v) {
  return String(v).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
