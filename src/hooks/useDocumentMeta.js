import { useEffect } from "react";
import { HOME_TITLE, pageTitle } from "../lib/titles";

const SITE_URL = "https://blog.tcoefs-unijos.org";

const setAttr = (selector, attr, value) => {
  const el = document.querySelector(selector);
  if (!el) return null;
  const previous = el.getAttribute(attr);
  if (value) el.setAttribute(attr, value);
  return () => previous !== null && el.setAttribute(attr, previous);
};

/**
 * Keep the tab title, description, canonical link and social-card tags in
 * step with the page. The server sends the same tags for the first page
 * (api/home-page.js, api/news-page.js); this keeps them right as readers move
 * between pages in the app. `noindex` marks pages such as search results.
 */
export function useDocumentMeta(title, description, { path, noindex = false } = {}) {
  useEffect(() => {
    const full = pageTitle(title);
    document.title = full;
    const url = `${SITE_URL}${path ?? window.location.pathname}`;
    const undo = [
      setAttr('meta[name="description"]', "content", description),
      setAttr('meta[property="og:description"]', "content", description),
      setAttr('meta[name="twitter:description"]', "content", description),
      setAttr('meta[property="og:title"]', "content", full),
      setAttr('meta[name="twitter:title"]', "content", full),
      setAttr('link[rel="canonical"]', "href", url),
      setAttr('meta[property="og:url"]', "content", url),
      setAttr('meta[name="robots"]', "content", noindex ? "noindex, follow" : null),
    ];
    return () => {
      document.title = HOME_TITLE;
      undo.forEach((fn) => fn && fn());
    };
  }, [title, description, path, noindex]);
}
