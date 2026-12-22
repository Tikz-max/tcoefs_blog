import { Link } from "react-router-dom";
import { ArrowUp, Moon, Rss, Sun } from "lucide-react";
import { CATEGORIES, ORG_NAME } from "../../lib/content";
import { navItems, site, socials } from "../../lib/site";
import { useTheme } from "../../hooks/useTheme";

/* Footer of the main TCoEFS website (components/footer.tsx): a call to work
   together, then the full sitemap built from the main site's navigation, with
   one extra column for the blog. The newsletter form is left out because the
   blog has no endpoint for it. */

const linkCls =
  "inline-flex min-h-11 items-center text-[0.9375rem] text-white/70 transition-colors hover:text-white lg:min-h-0";

const SiteFooter = () => {
  const { theme, toggle } = useTheme();
  const columns = navItems.filter((i) => i.children);
  const singles = navItems.filter((i) => !i.children);
  const last = columns[columns.length - 1];

  return (
    <footer className="no-print bg-forest text-white">
      {/* Work with us */}
      <div className="border-b border-white/12">
        <div className="shell grid gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:items-end">
          <h2 className="display text-[clamp(2rem,4vw,3.5rem)] lg:col-span-7">
            Fund research, host a student, or build a programme with us.
          </h2>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <a href={site.partner} className="btn btn-lime btn-lg">Partner with the Centre</a>
            <a href={site.contact} className="btn btn-outline-light btn-lg">Contact us</a>
          </div>
        </div>
      </div>

      {/* Sitemap */}
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:gap-x-8 lg:grid-cols-3 lg:gap-y-12 xl:grid-cols-[minmax(0,1.7fr)_repeat(5,minmax(0,1fr))]">
        <div className="col-span-2 lg:col-span-3 xl:col-span-1">
          <a href={site.home} className="inline-flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded bg-white p-1.5">
              <img src="/tcoefs-logo-208.webp" alt="" width="104" height="90" loading="lazy" className="h-auto w-full" />
            </span>
            <span className="max-w-[16rem] font-sans text-[1.0625rem] font-semibold leading-tight">
              TETFund Centre of Excellence in Food Security
            </span>
          </a>
          <address className="mt-6 not-italic text-[0.9375rem] leading-relaxed text-white/75">
            {site.address.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
            <a href={`mailto:${site.email}`} className="mt-2 flex min-h-11 items-center text-white hover:underline lg:mt-3 lg:block lg:min-h-0">{site.email}</a>
            <a href={site.phoneHref} className="flex min-h-11 items-center text-white/75 hover:text-white lg:block lg:min-h-0">{site.phone}</a>
          </address>
          <ul className="mt-4 flex flex-wrap gap-x-5 lg:mt-6 lg:gap-y-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[0.9375rem] text-white/70 underline-offset-4 hover:text-white hover:underline lg:min-h-0">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {columns.map((col) => (
          <nav key={col.label} aria-label={col.label}>
            <h3 className="text-[0.9375rem] font-semibold text-white">{col === last ? "News and more" : col.label}</h3>
            <ul className="mt-2 lg:mt-4 lg:space-y-2.5">
              {col.children.map((c) => (
                <li key={c.label}>
                  {c.to ? (
                    <Link to={c.to} className={linkCls}>{c.label}</Link>
                  ) : (
                    <a href={c.href} className={linkCls}>{c.label}</a>
                  )}
                </li>
              ))}
              {col === last && (
                <>
                  {singles.map((p) => (
                    <li key={p.label}>
                      <a href={p.href} className={linkCls}>{p.label}</a>
                    </li>
                  ))}
                  <li>
                    <a href={site.contact} className={linkCls}>Contact</a>
                  </li>
                </>
              )}
            </ul>
          </nav>
        ))}

        <nav aria-label="Blog">
          <h3 className="text-[0.9375rem] font-semibold text-white">Blog</h3>
          <ul className="mt-2 lg:mt-4 lg:space-y-2.5">
            <li>
              <Link to="/" className={linkCls}>Latest stories</Link>
            </li>
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/?topic=${c.slug}`} className={linkCls}>{c.name}</Link>
              </li>
            ))}
            <li>
              <Link to="/write-for-us" className={linkCls}>Write for us</Link>
            </li>
            <li>
              <a href="/rss.xml" className={`${linkCls} gap-1.5`}>
                RSS feed <Rss className="size-3.5" />
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Funder and host */}
      <div className="border-t border-white/12">
        <div className="shell flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="flex items-center gap-4">
              <span className="text-[0.8125rem] text-white/60">Funded by</span>
              <span className="rounded bg-white px-3 py-2">
                <img src="/partners/tetfund.png" alt="Tertiary Education Trust Fund (TETFund)" width="101" height="28" loading="lazy" className="h-7 w-auto" />
              </span>
            </span>
            <span className="flex items-center gap-4">
              <span className="text-[0.8125rem] text-white/60">Hosted by</span>
              <span className="rounded bg-white px-3 py-2">
                <img src="/partners/university-of-jos.png" alt="University of Jos" width="150" height="28" loading="lazy" className="h-7 w-auto" />
              </span>
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <p className="text-[0.8125rem] text-white/55">
              <a href={site.cookies} className="mr-5 hover:text-white hover:underline">Cookie notice</a>
              © {new Date().getFullYear()} {ORG_NAME}, University of Jos.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggle}
                className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[4px] px-3 text-[0.8125rem] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
              >
                {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
                {theme === "dark" ? "Light theme" : "Dark theme"}
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[4px] px-3 text-[0.8125rem] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ArrowUp className="size-3.5" /> Back to top
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
