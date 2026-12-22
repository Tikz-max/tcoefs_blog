// Serve story photos through the main site's image service, which resizes
// them and converts them to AVIF or WebP. A phone then downloads a picture
// sized for its screen instead of the full original (often 200 KB or more).
// Only photos the main site is set up to resize are rewritten; anything
// else is used as it is.

const MAIN = "https://www.tcoefs-unijos.org";
const REMOTE = ["hebbkx1anhila5yf.public.blob.vercel-storage.com", "blog.tcoefs-unijos.org", "res.cloudinary.com"];
// Must be widths the main site's image service accepts.
const WIDTHS = [384, 640, 828, 1080, 1920];

function source(src) {
  if (!src || typeof src !== "string") return null;
  if (src.startsWith(`${MAIN}/`) && !src.startsWith(`${MAIN}/_next/`)) return src.slice(MAIN.length);
  try {
    const u = new URL(src);
    return u.protocol === "https:" && REMOTE.includes(u.hostname) ? src : null;
  } catch {
    return null;
  }
}

const at = (path, w) => `${MAIN}/_next/image?url=${encodeURIComponent(path)}&w=${w}&q=75`;

/** { src, srcSet } for an <img>, or just { src } when the photo cannot be resized. */
export function responsive(src, fallbackWidth = 828) {
  const path = source(src);
  if (!path) return { src };
  return { src: at(path, fallbackWidth), srcSet: WIDTHS.map((w) => `${at(path, w)} ${w}w`).join(", ") };
}

// Widths of the two large photographs. The server asks for the same ones
// early (api/_lib/seo.js), so the browser must be given identical values.
export const LEAD_SIZES = "(min-width: 1024px) 480px, (min-width: 768px) 60vw, 100vw";
export const COVER_SIZES = "(min-width: 1280px) 1200px, 100vw";
