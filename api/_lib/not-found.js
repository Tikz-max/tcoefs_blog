import { SITE_URL, appShell, prerender } from "./seo.js";

/**
 * A missing address: the app's own "not found" page, sent with status 404 so
 * search engines drop it. Kept briefly, as a story may be published there.
 */
export async function notFoundPage(req, res) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=60");
  const body = prerender(`<h1>This page could not be found</h1><p>The link may be mistyped or the story may have moved. <a href="${SITE_URL}/">Back to the TCoEFS Blog</a></p>`);
  const shell = await appShell(req, {
    title: "Page not found | TCoEFS Blog",
    description: "This page could not be found on the TCoEFS Blog.",
    url: null,
    image: `${SITE_URL}/og-default.png`,
    extraHead: `<meta name="robots" content="noindex, follow" />`,
    body,
  });
  return res
    .status(404)
    .end(shell || `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, follow"><title>Page not found | TCoEFS Blog</title></head><body>${body}</body></html>`);
}
