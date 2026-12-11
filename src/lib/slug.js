// Readable story addresses: /news/students-study-a-working-dairy-at-arla-dano
// rather than /news/news13. Shared by the browser app and the server pages,
// so both always agree on a story's address. No imports: plain functions.

const MAX_LENGTH = 72;
const TRAILING = /-(a|an|and|as|at|by|for|from|in|into|of|on|or|the|to|towards|with)$/;

/** A headline (or a typed address) as a lowercase, hyphenated web address. */
export const slugify = (text = "") => {
  const words = String(text)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’‘`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (words.length <= MAX_LENGTH) return words;
  const cut = words.slice(0, MAX_LENGTH + 1);
  const end = cut.lastIndexOf("-");
  let short = (end > 30 ? cut.slice(0, end) : words.slice(0, MAX_LENGTH)).replace(/-+$/g, "");
  // Do not end a shortened address on a joining word ("...-with-uslge-and").
  while (TRAILING.test(short) && short.lastIndexOf("-") > 30) short = short.replace(TRAILING, "");
  return short;
};

/** The address a story is stored with, or one made from its headline. */
const baseSlug = (a) => slugify(a.slug || a.title || "") || slugify(String(a.id)) || "story";

const storyTime = (a) => {
  const v = String(a.published_date || a.date || a.created_at || "");
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(v);
  const t = m ? Date.UTC(+m[1], +m[2] - 1, +(m[3] || 1)) : new Date(v).getTime();
  return Number.isNaN(t) ? 0 : t;
};

/**
 * Give every story in the list its address, in place of nothing it already
 * has: a stored address wins, then the headline. When two stories would share
 * an address, the older one keeps it and the newer gets "-2", "-3"...
 * Returns new objects; the list order is unchanged.
 */
export const withSlugs = (list = []) => {
  const taken = new Set();
  const byAge = [...list].sort((a, b) => Number(!b.slug) - Number(!a.slug) || storyTime(a) - storyTime(b));
  const slugs = new Map();
  for (const a of byAge) {
    const base = baseSlug(a);
    let slug = base;
    for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
    taken.add(slug);
    slugs.set(a, slug);
  }
  return list.map((a) => ({ ...a, slug: slugs.get(a) }));
};

/** Find a story by its address or, for old links, by its id. */
export const findStory = (list = [], param = "") => {
  const key = String(param);
  return list.find((a) => a.slug === key) || list.find((a) => String(a.id) === key) || null;
};

/** The story's path on the blog. */
export const storyPath = (a) => `/news/${encodeURIComponent(a?.slug || a?.id || "")}`;
