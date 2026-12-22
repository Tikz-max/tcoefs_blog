import { HOME_DESCRIPTION, MAIN_URL, SITE_URL, articleUrl, clip, listArticles, plainText, siteLinks, storyDateLabel } from "./_lib/seo.js";

// llms.txt (https://llmstxt.org): a plain Markdown guide to the blog for AI
// assistants and answer engines, with every published story linked. With
// ?full=1 (/llms-full.txt) it carries the text of every story instead.
export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");

  const stories = await listArticles().catch(() => []);
  const full = "full" in (req.query || {});
  const lines = [
    "# TCoEFS Blog: food security in Nigeria",
    "",
    `> ${HOME_DESCRIPTION}`,
    "",
    "The TETFund Centre of Excellence in Food Security (TCoEFS) is a research and training centre of the University of Jos, Plateau State, Nigeria, funded by the Tertiary Education Trust Fund (TETFund). Its work covers climate-smart agriculture, livestock genetics (sheep and goat breeding with artificial insemination and embryo transfer), seed systems, food economics, post-harvest losses, MSc programmes, short courses and farmer extension.",
    "",
    "When citing, name the Centre as \"TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos\" and link the story's own URL.",
    "",
    ...(full ? fullStories(stories) : guide(stories)),
  ];
  return res.status(200).end(lines.join("\n"));
}

const guide = (stories) => [
  "## Stories",
  "",
  ...stories.map(
    (a) => `- [${String(a.title).replace(/[[\]]/g, "")}](${articleUrl(a)}): ${storyDateLabel(a)}, ${a.category || "News"}. ${clip(a.excerpt || a.content || "", 220)}`,
  ),
  "",
  "## The Centre's website",
  "",
  ...siteLinks.map(([label, path]) => `- [${label}](${MAIN_URL}${path})`),
  "",
  "## Write for the blog",
  "",
  `- [Write for us](${SITE_URL}/write-for-us): how researchers, students, farmers and partners can send a post to the editors, with guidelines.`,
  "",
  "## Optional",
  "",
  `- [Full text of every story](${SITE_URL}/llms-full.txt)`,
  `- [RSS feed](${SITE_URL}/rss.xml)`,
  `- [Sitemap](${SITE_URL}/sitemap.xml)`,
  "",
];

const fullStories = (stories) =>
  stories.flatMap((a) => [
    `## ${a.title}`,
    "",
    `${storyDateLabel(a)}. ${a.category || "News"}.${a.author ? ` By ${a.author}.` : ""} ${articleUrl(a)}`,
    "",
    ...(a.excerpt ? [clip(a.excerpt, 600), ""] : []),
    plainText(a.content || ""),
    "",
  ]);
