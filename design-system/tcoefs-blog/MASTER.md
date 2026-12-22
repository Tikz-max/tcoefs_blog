# TCoEFS Blog design system (master, v5: one site with the main website)

The blog is styled as a section of the main TCoEFS website (www.tcoefs-unijos.org, repo `tcoefs_vercel`),
not as a separate product. When the main site's look changes, change the blog to match.

| Area | Source in the main site | Blog file |
| --- | --- | --- |
| Tokens, fonts, `.display`, `.eyebrow`, `.shell`, `.lede` | `app/globals.css` | `src/index.css` |
| Header (brand, nav, search, "Partner with us") | `components/navbar.tsx` | `src/components/site/SiteHeader.jsx` |
| Footer (call-out, sitemap, socials, funder and host) | `components/footer.tsx` | `src/components/site/SiteFooter.jsx` |
| Navigation and contact details | `lib/site.ts` | `src/lib/site.js` (absolute URLs to the main site) |
| Story cards | `components/home/field-notes.tsx` | `src/components/site/ArticleCard.jsx` |
| Buttons, section headers | `components/site/ui.tsx` | `.btn` classes in `src/index.css` |
| Inner-page hero | `components/site/page-hero.tsx` | `Band` and `Crumbs` in `src/pages/Homepage.jsx` |

## Rules

- Type: Source Serif 4 Variable (headlines and story text), Open Sans Variable (menus, labels, buttons; as on the main site), from `@fontsource-variable`.
- Colour: forest `#0B2A1C`, pine `#0A7A46`, leaf `#075C34`, lime `#C8F56A`, mist `#F3F5F1`, paper `#FFFFFF`,
  ink `#0C1F16`, stone `#4B5850`, line `#D8DDD6`. Light is the default; an optional dark theme is kept for
  readers who switch it on in the footer. The editorial desk always uses `.theme-light`.
- Shape: 24px cards with a hairline border, rounded-full pill buttons, lime chips on photographs and forest bands.
- Layout: `.shell` (max 84rem, gutter 1.25/2/3rem). Sections alternate paper and mist; forest bands for heroes
  and the footer.
- Reading: story body at about 68ch, 18 to 20px Source Serif, line height 1.7, serif headings.
- Header and footer links to the main site use absolute URLs and open in the same tab; "Blog" is the current item.
- Tap targets at least 44px; no horizontal scroll at 390, 768 and 1440px.
