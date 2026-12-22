// Shared by the server-rendered pages, sitemap and llms.txt: the story list,
// the Centre's details as schema.org data, and plain HTML that search engines
// and AI crawlers can read without running JavaScript.
// Files in api/ whose path starts with "_" are not deployed as routes.

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { findStory, storyPath, withSlugs } from "../../src/lib/slug.js";
import { HOME_DESCRIPTION, HOME_TITLE } from "../../src/lib/titles.js";
import { responsive } from "../../src/lib/image.js";

export const SITE_URL = "https://blog.tcoefs-unijos.org";
export const MAIN_URL = "https://www.tcoefs-unijos.org";
export const ORG_NAME = "TETFund Centre of Excellence in Food Security";

/** The phrase the blog is built to rank for, and its close variants. */
export const KEYWORD = "food security in Nigeria";
export const KEYWORDS = [
  "food security in Nigeria",
  "food security research",
  "TCoEFS",
  "TETFund Centre of Excellence in Food Security",
  "University of Jos",
  "Plateau State agriculture",
  "climate-smart agriculture",
  "livestock genetics",
  "post-harvest losses",
  "agricultural training Nigeria",
];

export { HOME_DESCRIPTION, HOME_TITLE };

const fallbackNews = JSON.parse(
  readFileSync(new URL("../../public/blog-images/news.generated.json", import.meta.url), "utf8"),
);

// Stories from the main site's events and field notes, shipped with the blog.
const centreStories = JSON.parse(
  readFileSync(new URL("../../src/content/centre-stories.json", import.meta.url), "utf8"),
);

const env = globalThis.process?.env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY;
export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

// ---------------------------------------------------------------- Text

export const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const stripHtml = (value = "") =>
  String(value)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Drop scripts, inline handlers and javascript: links from stored story HTML. */
export const cleanHtml = (value = "") =>
  String(value)
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|iframe|object|embed)[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');

/** Section headings one level below the title: some stories start at h3. */
export const levelHeadings = (html = "") => (/<h2[\s>]/i.test(html) ? html : html.replace(/<(\/?)h3(?=[\s>])/gi, "<$1h2"));

/** Story HTML as plain paragraphs, for llms-full.txt. */
export const plainText = (html = "") =>
  cleanHtml(html)
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<h[1-6][^>]*>/gi, "\n\n### ")
    .replace(/<\/(p|h[1-6]|ul|ol|blockquote|figure|div)>|<br\s*\/?>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const clip = (text = "", n = 158) => {
  const t = stripHtml(text);
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
};

/** JSON for a <script type="application/ld+json"> block, safe inside HTML. */
export const ldJson = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

export const absoluteUrl = (url) => {
  if (!url) return `${SITE_URL}/og-default.png`;
  if (/^https?:\/\//.test(url)) return url;
  return `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const MONTH_ONLY = /^\d{4}-\d{2}$/;

/** ISO 8601 date, or undefined when the stored value is not a date. A month alone (YYYY-MM) stands for its first day. */
export const isoDate = (value) => {
  if (!value) return undefined;
  const d = new Date(MONTH_ONLY.test(String(value)) ? `${value}-01` : value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
};

export const readableDate = (value) => {
  const iso = isoDate(value);
  if (!iso) return value ? String(value) : "";
  const monthOnly = MONTH_ONLY.test(String(value));
  return new Date(iso).toLocaleDateString("en-GB", { ...(monthOnly ? {} : { day: "numeric" }), month: "long", year: "numeric", timeZone: "UTC" });
};

/** The date as written for readers: a month alone stays a month. */
export const storyDateLabel = (a) =>
  /^[A-Za-z]+ \d{4}$/.test(String(a.date || "").trim()) ? String(a.date).trim() : readableDate(a.published_date || a.date);

/** A story's full address, using its readable slug (see src/lib/slug.js). */
export const articleUrl = (a) => `${SITE_URL}${storyPath(a)}`;

const tagsOf = (a) =>
  Array.isArray(a.tags)
    ? a.tags.filter(Boolean)
    : typeof a.tags === "string"
      ? a.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

// ---------------------------------------------------------------- Stories

// Bundled stories name their images under /news/; the files live in
// /blog-images/. Formats browsers cannot show (.x-emf) are dropped.
const fallbackImage = (src = "") => {
  if (!src || /\.x-emf$/i.test(src)) return "";
  return src.replace(/^\/news\//, "/blog-images/");
};

const fromFallback = (a) => ({
  id: String(a.id),
  title: a.title,
  excerpt: a.excerpt,
  content: a.fullContent,
  category: a.category,
  date: a.date,
  read_time: a.readTime,
  published_date: a.published_date || a.date,
  card_image_url: fallbackImage(a.image),
});

const titleKey = (t = "") => String(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Published stories, newest first: the database, plus bundled ones it lacks. */
export async function listArticles() {
  let rows = [];
  if (supabase) {
    const query = (withStatus) => {
      let q = supabase
        .from("articles")
        .select("*")
        .order("published_date", { ascending: false })
        .limit(500);
      if (withStatus) q = q.neq("status", "draft");
      return q;
    };
    let { data, error } = await query(true);
    if (error) ({ data, error } = await query(false));
    if (!error && data) rows = data.filter((a) => !a.status || a.status === "published");
  }
  // The bundled archive only stands in when the database gives nothing; its
  // stories are already in the database under other ids.
  const archive = rows.length ? [] : fallbackNews.map(fromFallback);
  const ids = new Set([...rows, ...archive].map((a) => String(a.id)));
  const titles = new Set([...rows, ...archive].map((a) => titleKey(a.title)));
  // Built-in stories retire once any of them has been imported into the desk.
  const imported = rows.some((a) => String(a.id).startsWith("centre-"));
  const centre = imported ? [] : centreStories.filter((a) => !ids.has(a.id) && !titles.has(titleKey(a.title)));
  const all = [...rows, ...archive, ...centre];
  const time = (a) => new Date(isoDate(a.published_date || a.date || a.created_at) || 0).getTime();
  return withSlugs(all.sort((a, b) => time(b) - time(a)));
}

/**
 * One story by its readable address or, for old links, its id. Returns the
 * story with its slug, and the list it came from (for "more stories").
 */
export async function findArticle(param) {
  const list = await listArticles().catch(() => []);
  const hit = findStory(list, param);
  if (hit) return { article: hit, list };
  const byId = await getArticle(param);
  return { article: byId ? withSlugs([byId])[0] : null, list };
}

/** One story by id or slug; null if missing or a draft. */
export async function getArticle(id) {
  if (supabase) {
    const centre = centreStories.find((a) => a.id === String(id));
    const { data, error } = await supabase.from("articles").select("*").eq("id", id).maybeSingle();
    if (error && !centre) throw error;
    if (data) return data.status === "draft" ? null : data;
    if (centre) {
      const { data: imported } = await supabase.from("articles").select("id").like("id", "centre-%").limit(1);
      return imported?.length ? null : centre;
    }
  } else {
    const centre = centreStories.find((a) => a.id === String(id));
    if (centre) return centre;
  }
  const fb = fallbackNews.find((a) => String(a.id) === String(id) || a.slug === id);
  return fb ? fromFallback(fb) : null;
}

// ---------------------------------------------------------------- schema.org

export const socials = [
  "https://www.linkedin.com/company/tetfund-centre-of-excellence-in-food-security-tcoefs-university-of-jos/",
  "https://www.facebook.com/profile.php?id=61579525078540",
  "https://www.instagram.com/tcoefs",
  "https://www.youtube.com/@TETFund_TCoEFS",
];

export const organization = {
  "@type": ["EducationalOrganization", "ResearchOrganization"],
  "@id": `${MAIN_URL}/#organization`,
  name: ORG_NAME,
  alternateName: "TCoEFS",
  url: MAIN_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/tcoefs-logo.png`, width: 104, height: 90 },
  email: "tcoefs@unijos.edu.ng",
  telephone: "+234 803 437 7953",
  address: {
    "@type": "PostalAddress",
    streetAddress: "University of Jos, Naraguta Campus",
    addressLocality: "Jos",
    addressRegion: "Plateau State",
    addressCountry: "NG",
  },
  parentOrganization: { "@type": "CollegeOrUniversity", name: "University of Jos", url: "https://www.unijos.edu.ng" },
  funder: { "@type": "GovernmentOrganization", name: "Tertiary Education Trust Fund (TETFund)", url: "https://tetfund.gov.ng" },
  knowsAbout: KEYWORDS,
  areaServed: { "@type": "Country", name: "Nigeria" },
  sameAs: socials,
};

export const website = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: "TCoEFS Blog",
  alternateName: "TETFund Centre of Excellence in Food Security blog",
  description: HOME_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": organization["@id"] },
  isPartOf: { "@type": "WebSite", url: `${MAIN_URL}/`, name: ORG_NAME },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

export function postingLd(a) {
  const url = articleUrl(a);
  const tags = tagsOf(a);
  const author = a.author
    ? { "@type": "Person", name: a.author, ...(a.author_role ? { jobTitle: a.author_role } : {}), affiliation: { "@id": organization["@id"] } }
    : { "@id": organization["@id"] };
  const text = stripHtml(a.content || "");
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: String(a.title || "").slice(0, 110),
    description: clip(a.excerpt || a.content || ""),
    image: [absoluteUrl(a.card_image_url || a.image_url)],
    datePublished: isoDate(a.published_date || a.date || a.created_at),
    dateModified: isoDate(a.updated_at || a.published_date || a.date || a.created_at),
    author,
    publisher: { "@id": organization["@id"] },
    isPartOf: { "@id": `${SITE_URL}/#blog` },
    articleSection: a.category || "News",
    keywords: [...new Set([...tags, a.category, "food security in Nigeria", "TCoEFS"].filter(Boolean))].join(", "),
    inLanguage: "en",
    ...(text ? { wordCount: text.split(" ").length } : {}),
    about: [{ "@type": "Thing", name: "Food security in Nigeria" }],
    locationCreated: { "@type": "Place", name: "Jos, Plateau State, Nigeria" },
  };
}

// ---------------------------------------------------------------- Plain HTML

/** The main site's sections, linked from every server-rendered page. */
export const siteLinks = [
  ["About the Centre", "/about"],
  ["Our people", "/about/leadership"],
  ["Facilities", "/about/facilities"],
  ["Enterprise and demonstration", "/enterprise-demonstration"],
  ["Research areas", "/programmes/research-innovation"],
  ["Sheep and goat breeding", "/programmes/sheep-goat-breeding"],
  ["How we do research", "/research-innovation"],
  ["Food security data", "/data"],
  ["Research repository", "/publications"],
  ["All programmes", "/programmes"],
  ["Postgraduate study", "/programmes/postgraduate"],
  ["Short courses and extension", "/programmes/training-extension"],
  ["Capacity building", "/training-capacity-building"],
  ["Partnerships", "/partnerships"],
  ["Newsletters and upcoming events", "/news/newsletters-events"],
  ["Events", "/events"],
  ["Photo gallery", "/gallery"],
  ["Videos", "/videos"],
  ["Resources", "/resources"],
  ["Questions and answers", "/faq"],
  ["Contact", "/contact"],
  ["Cookie notice", "/cookies"],
];

const navHtml = () => `
<nav aria-label="TCoEFS website">
  <p><a href="${MAIN_URL}/">${escapeHtml(ORG_NAME)} (TCoEFS), University of Jos</a> · <a href="${SITE_URL}/">Blog</a></p>
  <ul>${siteLinks.map(([label, path]) => `<li><a href="${MAIN_URL}${path}">${escapeHtml(label)}</a></li>`).join("")}</ul>
</nav>`;

const footerHtml = () => `
<footer>
  <p>${escapeHtml(ORG_NAME)} (TCoEFS), University of Jos, Naraguta Campus, Plateau State, Nigeria. Funded by the Tertiary Education Trust Fund (TETFund).</p>
  <p>Email: <a href="mailto:tcoefs@unijos.edu.ng">tcoefs@unijos.edu.ng</a>. Feeds: <a href="${SITE_URL}/rss.xml">RSS</a>, <a href="${SITE_URL}/sitemap.xml">sitemap</a>, <a href="${SITE_URL}/llms.txt">llms.txt</a>.</p>
</footer>`;

export const storyListHtml = (list) =>
  `<ul>${list
    .map(
      (a) =>
        `<li><article><h3><a href="${articleUrl(a)}">${escapeHtml(a.title)}</a></h3><p><time datetime="${escapeHtml(isoDate(a.published_date || a.date) || "")}">${escapeHtml(storyDateLabel(a))}</time> · ${escapeHtml(a.category || "News")}</p><p>${escapeHtml(clip(a.excerpt || a.content || "", 240))}</p></article></li>`,
    )
    .join("")}</ul>`;

/**
 * Server-rendered copy of a page, placed inside <div id="root">. Crawlers
 * that do not run JavaScript read it; in a browser React replaces it on start,
 * and the "js" class set in index.html hides it until then.
 */
export const prerender = (inner) =>
  `<div class="seo-prerender">${navHtml()}<main>${inner}</main>${footerHtml()}</div>`;

// ---------------------------------------------------------------- App shell

/** Story fields the front page and story cards need; body text is left out. */
export const summaryOf = (a) =>
  Object.fromEntries(
    ["id", "slug", "title", "excerpt", "category", "card_image_url", "date", "published_date", "read_time", "featured", "tags", "author"]
      .filter((k) => a[k] !== undefined && a[k] !== null)
      .map((k) => [k, a[k]]),
  );

/** Ask for the page's large photograph at once, at the size the app will use. */
export const preloadImage = (src, sizes) => {
  if (!src) return "";
  const img = responsive(src);
  return img.srcSet
    ? `<link rel="preload" as="image" imagesrcset="${escapeHtml(img.srcSet)}" imagesizes="${escapeHtml(sizes)}" fetchpriority="high" />`
    : `<link rel="preload" as="image" href="${escapeHtml(img.src)}" fetchpriority="high" />`;
};

/**
 * index.html with the generic tags replaced by the page's own. `data` is
 * handed to the app (src/lib/preloaded.js) so it can show the page at once.
 */
export async function appShell(req, { title, description, url, image, type = "website", extraHead = "", body = "", data = null }) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return null;
  try {
    const response = await fetch(`https://${host}/app.html`);
    if (!response.ok) return null;
    let html = await response.text();
    if (!html.includes('<div id="root"></div>')) return null;

    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, "")
      .replace(/<meta\s+(?:name|property)="(?:title|description|robots|og:[a-z:_]+|twitter:[a-z:_]+)"[\s\S]*?\/>/gi, "")
      .replace(/<link\s+rel="canonical"[^>]*>/i, "")
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");

    const head = `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    ${url ? `<link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:url" content="${escapeHtml(url)}" />` : ""}
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="TCoEFS Blog" />
    <meta property="og:locale" content="en_NG" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    ${extraHead}
    `;
    const json = data ? `<script type="application/json" id="tcoefs-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>` : "";
    // Functions, so that "$" in a story is not read as a replacement pattern.
    return html
      .replace("</head>", () => `${head}</head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>${json}`);
  } catch {
    return null;
  }
}
