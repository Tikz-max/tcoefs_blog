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
  storyListHtml,
  website,
} from "./_lib/seo.js";

// The blog's front page: the app shell with the keyword-led title, schema.org
// data for the Centre, the blog and its latest stories, and the story list as
// plain HTML for crawlers that do not run JavaScript.
export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");

  const stories = await listArticles().catch(() => []);
  const latest = stories.slice(0, 30);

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
        "@id": `${SITE_URL}/#page`,
        url: `${SITE_URL}/`,
        name: HOME_TITLE,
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
<h1>Food security in Nigeria: news and research from TCoEFS</h1>
<p>The blog of the <a href="${MAIN_URL}/">TETFund Centre of Excellence in Food Security (TCoEFS)</a> at the University of Jos, Plateau State. We report on our research into food security in Nigeria (climate-smart farming, livestock genetics, seed systems, food economics and post-harvest losses), on postgraduate study and short courses, and on partnerships with government, universities and development agencies. For the national figures, see <a href="${MAIN_URL}/data">food security data for Nigeria</a>.</p>
<section>
  <h2>Latest stories</h2>
  ${latest.length ? storyListHtml(latest) : "<p>Stories are on their way.</p>"}
</section>
<section>
  <h2>Topics</h2>
  <ul>
    <li><a href="${SITE_URL}/?topic=news">News</a>: announcements, events and institutional updates.</li>
    <li><a href="${SITE_URL}/?topic=research">Research</a>: findings and evidence on food systems and food security.</li>
    <li><a href="${SITE_URL}/?topic=training">Training</a>: capacity building, workshops and learning programmes.</li>
    <li><a href="${SITE_URL}/?topic=partnership">Partnership</a>: work with government, industry and development partners.</li>
  </ul>
</section>`);

  const shell = await appShell(req, {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/og-default.png`,
    extraHead: [
      `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
      ldJson(graph),
    ].join("\n    "),
    body,
  });
  if (shell) return res.status(200).end(shell);

  // The app shell could not be fetched: a complete page on its own.
  return res.status(200).end(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(HOME_TITLE)}</title>
    <meta name="description" content="${escapeHtml(HOME_DESCRIPTION)}" />
    <link rel="canonical" href="${SITE_URL}/" />
    ${ldJson(graph)}
    <style>body{margin:0;font-family:system-ui,sans-serif;line-height:1.6;color:#14201a}.seo-prerender{max-width:46rem;margin:0 auto;padding:2rem 1.25rem}a{color:#0a6b3e}</style>
  </head>
  <body>${body}</body>
</html>`);
}
