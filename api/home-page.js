import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  KEYWORDS,
  MAIN_URL,
  SITE_URL,
  appShell,
  articleUrl,
  escapeHtml,
  ldJson,
  listArticles,
  organization,
  prerender,
  preloadImage,
  storyListHtml,
  summaryOf,
  website,
} from "./_lib/seo.js";
import { CATEGORIES, categorySlug, findCategory } from "../src/lib/categories.js";
import { LEAD_SIZES } from "../src/lib/image.js";
import { pageTitle, topicTitle } from "../src/lib/titles.js";

// The blog's front page: the app shell with the keyword-led title, schema.org
// data for the Centre, the blog and its latest stories, and the story list as
// plain HTML for crawlers that do not run JavaScript.
export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");

  const stories = await listArticles().catch(() => []);

  // /?topic=research is a page of its own; searches and tags are not indexed.
  const { topic: topicParam, q, tag } = req.query || {};
  const topic = findCategory(Array.isArray(topicParam) ? topicParam[0] : topicParam);
  const search = !!(q || tag);
  const shown = topic ? stories.filter((a) => categorySlug(a.category) === topic.slug) : stories;
  const latest = shown.slice(0, 30);
  const title = topic ? pageTitle(topicTitle(topic)) : HOME_TITLE;
  const description = topic ? `${topic.blurb} From the blog of TCoEFS, the food security research centre at the University of Jos, Nigeria.` : HOME_DESCRIPTION;
  const url = topic ? `${SITE_URL}/?topic=${topic.slug}` : `${SITE_URL}/`;
  const lead = stories.find((a) => a.featured) || stories[0];

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      website,
      {
        "@type": "Blog",
        "@id": `${SITE_URL}/#blog`,
        url: `${SITE_URL}/`,
        name: "TCoEFS Blog: food security in Nigeria",
        description: HOME_DESCRIPTION,
        inLanguage: "en",
        keywords: KEYWORDS.join(", "),
        publisher: { "@id": organization["@id"] },
        blogPost: latest.slice(0, 20).map((a) => ({
          "@type": "BlogPosting",
          "@id": `${articleUrl(a)}#article`,
          url: articleUrl(a),
          headline: String(a.title || "").slice(0, 110),
        })),
      },
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: title,
        isPartOf: { "@id": website["@id"] },
        about: { "@id": organization["@id"] },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: latest.slice(0, 20).map((a, i) => ({ "@type": "ListItem", position: i + 1, url: articleUrl(a), name: a.title })),
        },
      },
    ],
  };

  const body = prerender(`
<h1>${topic ? escapeHtml(topicTitle(topic)) : "Food security in Nigeria: news and research from TCoEFS"}</h1>${topic ? `
<p>${escapeHtml(topic.blurb)}</p>` : ""}
<p>The blog of the <a href="${MAIN_URL}/">TETFund Centre of Excellence in Food Security (TCoEFS)</a> at the University of Jos, Plateau State. We report on our research into food security in Nigeria (climate-smart farming, livestock genetics, seed systems, food economics and post-harvest losses), on postgraduate study and short courses, and on partnerships with government, universities and development agencies. For the national figures, see <a href="${MAIN_URL}/data">food security data for Nigeria</a>.</p>
<section>
  <h2>Latest stories</h2>
  ${latest.length ? storyListHtml(latest) : "<p>Stories are on their way.</p>"}
</section>
<section>
  <h2>Topics</h2>
  <ul>
    ${CATEGORIES.map((c) => `<li><a href="${SITE_URL}/?topic=${c.slug}">${c.name}</a>: ${escapeHtml(c.blurb)}</li>`).join("\n    ")}
  </ul>
</section>`);

  const shell = await appShell(req, {
    title,
    description,
    url,
    image: `${SITE_URL}/og-default.png`,
    extraHead: [
      `<meta name="robots" content="${search ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1"}" />`,
      topic || search ? "" : preloadImage(lead?.card_image_url, LEAD_SIZES),
      ldJson(graph),
    ].join("\n    "),
    body,
    // A search looks inside the stories, so it waits for the full texts.
    data: search ? null : { list: stories.map(summaryOf) },
  });
  if (shell) return res.status(200).end(shell);

  // The app shell could not be fetched: a complete page on its own.
  return res.status(200).end(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(url)}" />
    ${ldJson(graph)}
    <style>body{margin:0;font-family:system-ui,sans-serif;line-height:1.6;color:#14201a}.seo-prerender{max-width:46rem;margin:0 auto;padding:2rem 1.25rem}a{color:#0a6b3e}</style>
  </head>
  <body>${body}</body>
</html>`);
}
