import { SITE_URL, appShell, escapeHtml, ldJson, organization, prerender, website } from "./_lib/seo.js";
import { GUIDE, STEPS, THEMES, WHO, WRITE_DESCRIPTION, WRITE_TITLE } from "../src/content/write-for-us.js";
import { pageTitle } from "../src/lib/titles.js";

const EDITORS = "info.tcoefs@gmail.com"; // as deskEmail in src/lib/site.js
const list = (items) => `<ul>${items.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>`;

// "Write for us": the app shell with the page's own title and its guidance as
// plain HTML for crawlers that do not run JavaScript.
export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  const url = `${SITE_URL}/write-for-us`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      website,
      { "@type": "WebPage", "@id": url, url, name: WRITE_TITLE, description: WRITE_DESCRIPTION, isPartOf: { "@id": website["@id"] }, publisher: { "@id": organization["@id"] } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Blog", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Write for us", item: url },
        ],
      },
    ],
  };
  const body = prerender(`
<h1>Write for the TCoEFS Blog</h1>
<p>Have research, an idea or a story from the field about food security in Nigeria? Share it with the people working on it. We welcome posts from researchers, students, farmers and practitioners.</p>
<h2>What we publish</h2>
${list(THEMES)}
<p>Research findings in plain language, practical lessons, analysis of a policy or market, and first-hand stories all work well.</p>
<h2>Who can write</h2>
${list(WHO)}
<p>You do not need to be part of the Centre. First-time writers are welcome: we will help you shape your post.</p>
<h2>Guidelines</h2>
<dl>${GUIDE.map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join("")}</dl>
<h2>How it works</h2>
<ol>${STEPS.map(([t, d]) => `<li><strong>${escapeHtml(t)}.</strong> ${escapeHtml(d)}</li>`).join("")}</ol>
<h2>Send your post</h2>
<p>Use the form on this page, or email your draft and photos to <a href="mailto:${EDITORS}">${EDITORS}</a>.</p>`);
  const shell = await appShell(req, {
    title: pageTitle(WRITE_TITLE),
    description: WRITE_DESCRIPTION,
    url,
    image: `${SITE_URL}/og-default.png`,
    extraHead: [`<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`, ldJson(graph)].join("\n    "),
    body,
  });
  if (shell) return res.status(200).end(shell);
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(pageTitle(WRITE_TITLE))}</title><link rel="canonical" href="${url}"></head><body>${body}</body></html>`);
}
