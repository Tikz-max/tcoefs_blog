import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronRight, Rss, Search, SearchX } from "lucide-react";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import Reveal from "../components/site/Reveal";
import {
  ArticleCard,
  ArticleCompact,
  ArticleFeature,
  ArticleListItem,
} from "../components/site/ArticleCard";
import { articlesApi } from "../lib/articles";
import {
  CATEGORIES,
  MAIN_SITE_URL,
  categorySlug,
  findCategory,
  normaliseTags,
  stripHtml,
} from "../lib/content";
import { site } from "../lib/site";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

const PAGE_SIZE = 9;
const MORE_STEP = 6;

/* ------------------------------------------------------ Shared pieces */

/** Breadcrumb in the main site's page-hero style: Home and News and events live on the main site. */
const Crumbs = ({ current, topicCrumb }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.875rem] text-white/75">
    <a href={site.home} className="inline-flex min-h-8 items-center hover:text-white">Home</a>
    <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
    <a href={site.newsEvents} className="inline-flex min-h-8 items-center hover:text-white">News and events</a>
    <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
    {current ? (
      <span aria-current="page" className="font-medium text-lime">Blog</span>
    ) : (
      <>
        <Link to="/" className="inline-flex min-h-8 items-center hover:text-white">Blog</Link>
        <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
        <span aria-current="page" className="font-medium text-lime">{topicCrumb}</span>
      </>
    )}
  </nav>
);

/** Forest band with a soft lime glow, as the main site's PageHero without a photograph. */
const Band = ({ children, className = "" }) => (
  <section className={`relative isolate overflow-hidden bg-forest text-white ${className}`}>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-1/4 -top-1/2 -z-10 h-[160%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(200,245,106,0.16),transparent)]"
    />
    <div className="shell pb-14 pt-12 sm:pb-16 sm:pt-16">{children}</div>
  </section>
);

const SectionTitle = ({ eyebrow, title, id, children }) => (
  <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
    <div>
      {eyebrow && <p className="text-[0.95rem] font-medium text-pine">{eyebrow}</p>}
      <h2 id={id} className="display mt-3 text-[clamp(2rem,4.2vw,3.5rem)] text-ink">{title}</h2>
    </div>
    {children}
  </div>
);

/* --------------------------------------------------------------- Hero */

const Hero = ({ total, counts, onSearch }) => (
  <Band>
    <Crumbs current />

    <h1 className="display fade-up mt-5 max-w-5xl text-[clamp(2.5rem,6vw,5.25rem)] !leading-[0.98] !tracking-[-0.045em]">
      News and research on food security in Nigeria
    </h1>

    <p className="fade-up mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-white/80 sm:text-[1.125rem]" style={{ "--d": 1 }}>
      Research, training and partnership updates from the TETFund Centre of Excellence in Food Security, University of Jos.
    </p>

    <form
      onSubmit={onSearch}
      role="search"
      className="fade-up mt-8 flex w-full max-w-xl items-center gap-2 rounded-full bg-white p-1.5 pl-5"
      style={{ "--d": 2 }}
    >
      <Search className="size-[1.125rem] shrink-0 text-[#4b5850]" aria-hidden="true" />
      <input
        name="q"
        placeholder="Search stories"
        aria-label="Search stories"
        className="h-11 w-full min-w-0 bg-transparent text-[1rem] text-[#0c1f16] outline-none placeholder:text-[#4b5850]/80"
      />
      <button type="submit" className="inline-flex h-11 shrink-0 items-center rounded-full bg-forest px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-leaf">
        Search
      </button>
    </form>

    <ul className="fade-up mt-7 flex flex-wrap gap-2" style={{ "--d": 3 }} aria-label="Browse by topic">
      {CATEGORIES.map((c) => (
        <li key={c.slug}>
          <Link
            to={`/?topic=${c.slug}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-[0.9rem] font-medium text-white transition-colors hover:bg-white/20"
          >
            {c.name}
            <span className="text-[0.8rem] tabular-nums text-lime">{counts[c.slug] || 0}</span>
          </Link>
        </li>
      ))}
      <li className="inline-flex min-h-11 items-center px-2 text-[0.9rem] text-white/60">
        {total} {total === 1 ? "story" : "stories"} published
      </li>
    </ul>
  </Band>
);

const HomeSkeleton = () => (
  <div aria-busy="true" aria-label="Loading stories">
    <section className="bg-forest">
      <div className="shell pb-16 pt-14 sm:pt-20">
        <div className="skeleton !bg-white/10 !bg-none h-4 w-56" />
        <div className="skeleton !bg-white/10 !bg-none mt-6 h-16 w-full max-w-[860px]" />
        <div className="skeleton !bg-white/10 !bg-none mt-3 h-16 w-2/3 max-w-[560px]" />
        <div className="skeleton !bg-white/10 !bg-none mt-8 h-14 w-full max-w-xl !rounded-full" />
      </div>
    </section>
    <section className="bg-mist py-16">
      <div className="shell grid gap-4 lg:grid-cols-3">
        <div className="skeleton h-[26rem] !rounded-[24px] lg:col-span-2 lg:row-span-2" />
        <div className="skeleton h-64 !rounded-[24px]" />
        <div className="skeleton h-64 !rounded-[24px]" />
      </div>
    </section>
  </div>
);

/* --------------------------------------------------------------- Page */

const Homepage = () => {
  const [params, setParams] = useSearchParams();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [moreVisible, setMoreVisible] = useState(MORE_STEP);
  const [sort, setSort] = useState("newest");

  const topic = findCategory(params.get("topic") || "");
  const query = (params.get("q") || "").trim();
  const tag = (params.get("tag") || "").trim();
  const filtering = !!(topic || query || tag);

  useDocumentMeta(
    topic ? `${topic.name}: food security in Nigeria` : query ? `Search: ${query}` : tag ? tag : null,
    topic?.blurb,
    { path: topic ? `/?topic=${topic.slug}` : "/", noindex: !!(query || tag) },
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await articlesApi.listPublished();
      if (cancelled) return;
      setArticles(data);
      setFailed(!!error && data.length === 0);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setVisible(PAGE_SIZE);
    window.scrollTo({ top: 0 });
  }, [topic?.slug, query, tag]);

  const counts = useMemo(() => {
    const map = {};
    articles.forEach((a) => {
      const slug = categorySlug(a.category);
      map[slug] = (map[slug] || 0) + 1;
    });
    return map;
  }, [articles]);

  const results = useMemo(() => {
    if (!filtering) return [];
    const q = query.toLowerCase();
    const list = sort === "oldest" ? [...articles].reverse() : articles;
    return list.filter((a) => {
      if (topic && categorySlug(a.category) !== topic.slug) return false;
      if (tag && !normaliseTags(a.tags).some((t) => t.toLowerCase() === tag.toLowerCase())) return false;
      if (!q) return true;
      return [a.title, a.excerpt, a.category, a.author, normaliseTags(a.tags).join(" "), stripHtml(a.content)]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q));
    });
  }, [articles, filtering, topic, query, tag, sort]);

  const lead = articles.find((a) => a.featured) || articles[0];
  const rest = articles.filter((a) => a.id !== lead?.id);
  const side = rest.slice(0, 2);
  const compact = rest.slice(2, 5);
  const more = rest.slice(5);

  const onSearch = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    if (q) setParams({ q });
  };

  const archiveLabel = topic && !query && !tag ? topic.name : tag && !query ? tag : `“${query}”`;
  const crumbLabel = topic && !query && !tag ? topic.name : tag && !query ? "Tag" : "Search";

  return (
    <div className="min-h-screen bg-paper">
      <SiteHeader />

      {loading ? (
        <HomeSkeleton />
      ) : failed ? (
        <main id="main" tabIndex={-1} className="shell py-32 text-center focus:outline-none">
          <h1 className="display display-lg text-ink">Stories could not be loaded</h1>
          <p className="mx-auto mt-4 max-w-md text-stone">Please check your connection and try again in a moment.</p>
          <button onClick={() => window.location.reload()} className="btn btn-primary btn-lg mt-8">Try again</button>
        </main>
      ) : filtering ? (
        /* ------------------------------ Archive ------------------------------ */
        <main id="main" tabIndex={-1} className="focus:outline-none">
          <Band>
            <Crumbs topicCrumb={crumbLabel} />
            <h1 className="display mt-5 max-w-5xl break-words text-[clamp(2.5rem,6vw,5.25rem)] !leading-[0.98] !tracking-[-0.045em]">
              {archiveLabel}
            </h1>
            {topic && !query && <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-white/80 sm:text-[1.125rem]">{topic.blurb}</p>}
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="inline-flex min-h-9 items-center rounded-full border border-white/20 bg-white/10 px-3.5 text-[0.85rem] font-medium text-white">
                {results.length} {results.length === 1 ? "story" : "stories"}
              </span>
              {query && topic && (
                <span className="inline-flex min-h-9 items-center rounded-full border border-white/20 bg-white/10 px-3.5 text-[0.85rem] font-medium text-white">{topic.name}</span>
              )}
              {(query || tag) && (
                <button onClick={() => setParams({})} className="inline-flex min-h-11 items-center rounded-full bg-lime px-5 text-[0.85rem] font-semibold text-[#0c1f16] transition-transform hover:-translate-y-0.5">
                  Clear
                </button>
              )}
              <label className="ml-auto flex items-center gap-2 text-[0.85rem] text-white/75">
                Sort
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="h-11 rounded-full border border-white/20 bg-white/10 pl-4 pr-3 text-[0.9rem] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-lime"
                >
                  <option value="newest" className="text-black">Newest first</option>
                  <option value="oldest" className="text-black">Oldest first</option>
                </select>
              </label>
            </div>
          </Band>

          <div className="bg-mist py-12 sm:py-16">
            <div className="shell grid gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                {results.length === 0 ? (
                  <div className="card p-10 text-center sm:p-12">
                    <SearchX size={36} className="mx-auto text-stone" />
                    <h2 className="display display-md mt-5 text-ink">No stories found</h2>
                    <p className="mt-3 text-stone">Try a different search term, or browse the latest stories.</p>
                    <Link to="/" className="btn btn-primary btn-lg mt-7">Browse latest</Link>
                  </div>
                ) : (
                  <>
                    {results.slice(0, visible).map((a, i) => (
                      <Reveal key={a.id} index={i % 3}>
                        <ArticleListItem article={a} />
                      </Reveal>
                    ))}
                    {results.length > visible && (
                      <div className="pt-4">
                        <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn btn-secondary btn-lg">Show more stories</button>
                      </div>
                    )}
                  </>
                )}
              </div>
              <aside className="lg:col-span-4">
                <div className="card p-6 lg:sticky lg:top-28">
                  <p className="eyebrow text-pine">Browse by topic</p>
                  <ul className="mt-3">
                    {CATEGORIES.map((c) => (
                      <li key={c.slug} className="border-b border-line last:border-0">
                        <Link
                          to={`/?topic=${c.slug}`}
                          aria-current={topic?.slug === c.slug ? "page" : undefined}
                          className={`flex min-h-14 items-center justify-between gap-3 font-display text-[1.25rem] font-bold tracking-[-0.02em] transition-colors hover:text-pine ${
                            topic?.slug === c.slug ? "text-pine" : "text-ink"
                          }`}
                        >
                          {c.name}
                          <span className="rounded-full bg-mist px-3 py-1 font-sans text-[0.8rem] font-medium tabular-nums text-stone">{counts[c.slug] || 0}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        </main>
      ) : articles.length === 0 ? (
        <main id="main" tabIndex={-1} className="shell py-32 text-center focus:outline-none">
          <h1 className="display display-lg text-ink">Stories are on their way</h1>
          <p className="mt-4 text-stone">Please check back soon.</p>
        </main>
      ) : (
        /* ----------------------------- Front page ---------------------------- */
        <main id="main" tabIndex={-1} className="focus:outline-none">
          <Hero total={articles.length} counts={counts} onSearch={onSearch} />

          {/* Latest: one large story and the rest beside it (main site field notes) */}
          <section aria-labelledby="latest" className="bg-mist py-16 sm:py-24">
            <div className="shell">
              <SectionTitle eyebrow="Blog" title="Latest from the Centre" id="latest">
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  <a href={site.newsEvents} className="inline-flex min-h-11 items-center gap-1.5 text-[0.975rem] font-semibold text-pine">
                    Newsletters and events <ArrowUpRight className="size-4" />
                  </a>
                  <a href="/rss.xml" className="inline-flex min-h-11 items-center gap-1.5 text-[0.975rem] font-semibold text-pine">
                    RSS feed <Rss className="size-4" />
                  </a>
                </div>
              </SectionTitle>

              <div className="mt-10 grid gap-4 lg:grid-cols-3">
                <Reveal className="lg:col-span-2 lg:row-span-2">
                  <ArticleFeature article={lead} />
                </Reveal>
                {side.map((a, i) => (
                  <Reveal key={a.id} index={i + 1}>
                    <ArticleCard article={a} showExcerpt={false} />
                  </Reveal>
                ))}
              </div>

              {compact.length > 0 && (
                <ul className="mt-4 grid gap-4 md:grid-cols-3">
                  {compact.map((a, i) => (
                    <Reveal as="li" key={a.id} index={i}>
                      <ArticleCompact article={a} />
                    </Reveal>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* More stories */}
          {more.length > 0 && (
            <section aria-labelledby="more" className="py-16 sm:py-24">
              <div className="shell">
                <SectionTitle eyebrow="Archive" title="More stories" id="more" />
                <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {more.slice(0, moreVisible).map((a, i) => (
                    <Reveal key={a.id} index={i % 3}>
                      <ArticleCard article={a} />
                    </Reveal>
                  ))}
                </div>
                {more.length > moreVisible && (
                  <div className="mt-8">
                    <button onClick={() => setMoreVisible((v) => v + MORE_STEP)} className="btn btn-secondary btn-lg">
                      Show more stories
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Topics */}
          <section aria-labelledby="topics" className={`py-16 sm:py-24 ${more.length > 0 ? "bg-mist" : ""}`}>
            <div className="shell">
              <SectionTitle eyebrow="Topics" title="Explore by topic" id="topics" />
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {CATEGORIES.map((c, i) => (
                  <Reveal key={c.slug} index={i}>
                    <Link to={`/?topic=${c.slug}`} className="card group flex h-full min-h-[15rem] flex-col p-7">
                      <span className="text-[0.85rem] font-medium tabular-nums text-pine">
                        {counts[c.slug] || 0} {(counts[c.slug] || 0) === 1 ? "story" : "stories"}
                      </span>
                      <span className="display display-md mt-10 text-ink">{c.name}</span>
                      <span className="mt-2 text-[0.95rem] leading-relaxed text-stone">{c.blurb}</span>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[0.9375rem] font-semibold text-pine">
                        <span className="link-draw">Read {c.name.toLowerCase()} stories</span>
                        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Call for posts */}
          <section aria-labelledby="write" className="bg-forest py-14 text-white sm:py-20">
            <div className="shell grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <p className="text-[0.95rem] font-medium text-lime">Call for blog posts</p>
                <h2 id="write" className="display mt-3 text-[clamp(2rem,4.2vw,3.25rem)]">Have something to say about food security in Nigeria?</h2>
                <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-white/80">
                  Researchers, students, farmers and practitioners: send us your post and the editorial team will help you publish it here.
                </p>
              </div>
              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <Link to="/write-for-us" className="btn btn-lime btn-lg">
                  Write for us <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Closing */}
          <section aria-label="About the Centre" className={`py-16 sm:py-24 ${more.length > 0 ? "" : "bg-mist"}`}>
            <div className="shell grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="eyebrow text-pine">About the Centre</p>
                <p className="display display-lg mt-4 text-ink">Strengthening food systems through research, training and partnership.</p>
              </div>
              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <a href={MAIN_SITE_URL} className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-forest px-7 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-leaf">
                  Visit the main website
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </section>
        </main>
      )}

      <SiteFooter />
    </div>
  );
};

export default Homepage;
