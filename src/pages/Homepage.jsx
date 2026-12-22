import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronRight, Rss, Search } from "lucide-react";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import {
  ArticleCard,
  ArticleHeadline,
  ArticleLead,
  ArticleListItem,
  Meta,
} from "../components/site/ArticleCard";
import { articlesApi } from "../lib/articles";
import {
  CATEGORIES,
  categorySlug,
  findCategory,
  normaliseTags,
  stripHtml,
} from "../lib/content";
import { site } from "../lib/site";
import { storyPath } from "../lib/slug";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { preloadedStories } from "../lib/preloaded";
import { topicTitle } from "../lib/titles";

const PAGE_SIZE = 10;
const MORE_STEP = 8;

/* ------------------------------------------------------ Shared pieces */

const today = () =>
  new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** Breadcrumb: Home and News and events live on the main site. */
const Crumbs = ({ topicCrumb }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.8125rem] text-stone">
    <a href={site.home} className="inline-flex min-h-8 items-center hover:text-ink">Home</a>
    <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
    <a href={site.newsEvents} className="inline-flex min-h-8 items-center hover:text-ink">News and events</a>
    <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
    {topicCrumb ? (
      <>
        <Link to="/" className="inline-flex min-h-8 items-center hover:text-ink">Blog</Link>
        <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
        <span aria-current="page" className="text-ink">{topicCrumb}</span>
      </>
    ) : (
      <span aria-current="page" className="text-ink">Blog</span>
    )}
  </nav>
);

/**
 * Section masthead, as on a newspaper's section front: the title, a one-line
 * description, then a ruled bar with the topics and a search field.
 */
const Masthead = ({ title, dek, topicCrumb, active = "latest", query = "", onSearch }) => (
  <header className="bg-paper">
    <div className="shell pt-6 sm:pt-8">
      <Crumbs topicCrumb={topicCrumb} />
      <div className="mt-5 flex flex-col gap-3 pb-6 md:flex-row md:items-end md:justify-between md:gap-10 md:pb-7">
        <div className="min-w-0">
          <h1 className="break-words font-display text-[clamp(2.125rem,4.4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.015em] text-ink">
            {title}
          </h1>
          {dek && <p className="mt-3 max-w-[62ch] text-[1rem] leading-relaxed text-stone md:text-[1.0625rem]">{dek}</p>}
        </div>
        <p className="shrink-0 text-[0.8125rem] text-stone md:pb-1.5">
          <span className="hidden md:inline">{today()}</span>
          <a href="/rss.xml" className="inline-flex min-h-8 items-center gap-1.5 hover:text-ink md:ml-5">
            <Rss className="size-3.5" aria-hidden="true" /> RSS feed
          </a>
        </p>
      </div>

      <div className="flex flex-col border-y border-line border-t-ink md:flex-row md:items-stretch md:justify-between" style={{ borderTopWidth: 2 }}>
        <nav aria-label="Topics" className="no-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] md:mx-0 md:px-0">
          <ul className="flex h-12 items-stretch gap-6 whitespace-nowrap text-[0.9375rem]">
            {[{ slug: "latest", name: "Latest", to: "/" }, ...CATEGORIES.map((c) => ({ ...c, to: `/?topic=${c.slug}` }))].map((c) => (
              <li key={c.slug} className="flex">
                <Link
                  to={c.to}
                  aria-current={active === c.slug ? "page" : undefined}
                  className={`relative flex items-center font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:bg-pine after:transition-transform ${
                    active === c.slug ? "text-ink after:scale-x-100" : "text-ink-2 after:scale-x-0 hover:text-ink"
                  }`}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form onSubmit={onSearch} role="search" className="flex items-center border-t border-line py-2 md:border-0 md:py-0">
          <label className="flex h-9 w-full items-center gap-2 rounded-[4px] border border-line px-3 focus-within:border-ink md:w-64">
            <Search className="size-4 shrink-0 text-stone" aria-hidden="true" />
            <input
              key={query}
              name="q"
              defaultValue={query}
              placeholder="Search the blog"
              aria-label="Search the blog"
              className="h-full w-full min-w-0 bg-transparent text-[0.9375rem] text-ink outline-none placeholder:text-stone"
            />
          </label>
        </form>
      </div>
    </div>
  </header>
);

/** Section heading over a heavy rule, as on a newspaper page. */
const SectionHead = ({ id, title, children }) => (
  <div className="flex items-end justify-between gap-4 border-t-2 border-ink pt-3">
    <h2 id={id} className="font-display text-[1.5rem] font-semibold leading-tight text-ink">{title}</h2>
    {children}
  </div>
);

const HomeSkeleton = () => (
  <div className="shell pt-8" aria-busy="true" aria-label="Loading stories">
    <div className="skeleton h-3 w-48 !rounded-[2px]" />
    <div className="skeleton mt-6 h-12 w-full max-w-[640px] !rounded-[2px]" />
    <div className="skeleton mt-8 h-12 w-full !rounded-[2px]" />
    <div className="mt-8 grid gap-8 lg:grid-cols-12">
      <div className="skeleton aspect-[16/9] !rounded-none lg:col-span-8" />
      <div className="space-y-6 lg:col-span-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-20 !rounded-[2px]" />)}
      </div>
    </div>
  </div>
);

/** The call for posts, as an opinion desk's note. */
const WriteBox = ({ wide = false, className = "" }) => (
  <div className={`rounded-[6px] bg-mist p-6 sm:p-8 ${wide ? "md:flex md:items-center md:justify-between md:gap-10" : ""} ${className}`}>
    <div>
      <p className="text-[0.8125rem] font-semibold text-pine">Call for blog posts</p>
      <h2 className={`mt-2 font-display font-semibold leading-tight text-ink ${wide ? "text-[clamp(1.5rem,2.6vw,2rem)]" : "text-[1.375rem]"}`}>
        Write for the TCoEFS Blog
      </h2>
      <p className="mt-2 max-w-[58ch] text-[0.975rem] leading-relaxed text-ink-2">
        Researchers, students, farmers and practitioners: send us your post on food security in Nigeria and the editorial team will help you publish it.
      </p>
    </div>
    <Link to="/write-for-us" className={`btn btn-primary shrink-0 ${wide ? "mt-5 md:mt-0" : "mt-5"}`}>
      Send a post <ArrowRight className="size-4" />
    </Link>
  </div>
);

/* --------------------------------------------------------------- Page */

const Homepage = () => {
  const [params, setParams] = useSearchParams();
  const [articles, setArticles] = useState(preloadedStories);
  const [loading, setLoading] = useState(() => preloadedStories().length === 0);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [moreVisible, setMoreVisible] = useState(MORE_STEP);
  const [sort, setSort] = useState("newest");

  const topic = findCategory(params.get("topic") || "");
  const query = (params.get("q") || "").trim();
  const tag = (params.get("tag") || "").trim();
  const filtering = !!(topic || query || tag);

  useDocumentMeta(
    topic ? topicTitle(topic) : query ? `Search: ${query}` : tag ? tag : null,
    topic?.blurb,
    { path: topic ? `/?topic=${topic.slug}` : "/", noindex: !!(query || tag) },
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await articlesApi.listPublished();
      if (cancelled) return;
      // Keep the stories that came with the page if the database cannot be reached.
      if (data.length > 0 || !error) setArticles(data);
      setFailed(!!error && data.length === 0 && preloadedStories().length === 0);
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
  const top = rest.slice(0, 4);
  const more = rest.slice(4);
  const byTopic = CATEGORIES.map((c) => ({
    ...c,
    stories: articles.filter((a) => categorySlug(a.category) === c.slug).slice(0, 3),
  })).filter((c) => c.stories.length > 0);

  const onSearch = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    setParams(q ? { q } : {});
  };

  const archiveLabel = topic && !query && !tag ? topic.name : tag && !query ? tag : `Search: “${query}”`;
  const crumbLabel = topic && !query && !tag ? topic.name : tag && !query ? "Tag" : "Search";
  const frontDek = "News, research and training from the TETFund Centre of Excellence in Food Security, University of Jos.";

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
          <Masthead
            title={archiveLabel}
            dek={topic && !query && !tag ? topic.blurb : null}
            topicCrumb={crumbLabel}
            active={topic && !query && !tag ? topic.slug : ""}
            query={query}
            onSearch={onSearch}
          />

          <div className="shell grid gap-x-12 gap-y-12 pb-20 pt-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.875rem] text-stone">
                <span>
                  {results.length} {results.length === 1 ? "story" : "stories"}
                  {query && topic ? ` in ${topic.name}` : ""}
                </span>
                {(query || tag) && (
                  <button onClick={() => setParams({})} className="font-semibold text-pine underline-offset-4 hover:underline">
                    Clear search
                  </button>
                )}
                <label className="ml-auto flex items-center gap-2">
                  Sort
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="h-9 rounded-[4px] border border-line bg-paper px-2 text-[0.875rem] font-medium text-ink outline-none focus-visible:border-ink"
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </label>
              </div>

              {results.length === 0 ? (
                <div className="border-t border-line py-14">
                  <h2 className="font-display text-[1.5rem] font-semibold text-ink">No stories found</h2>
                  <p className="mt-2 text-stone">Try a different word, or browse the latest stories.</p>
                  <Link to="/" className="btn btn-primary mt-6">Latest stories</Link>
                </div>
              ) : (
                <>
                  <div className="border-t border-line pt-7">
                    {results.slice(0, visible).map((a) => (
                      <ArticleListItem key={a.id} article={a} />
                    ))}
                  </div>
                  {results.length > visible && (
                    <div className="pt-8">
                      <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn btn-secondary">Load more stories</button>
                    </div>
                  )}
                </>
              )}
            </div>

            <aside className="lg:col-span-4 lg:border-l lg:border-line lg:pl-10">
              <div className="lg:sticky lg:top-28">
                <SectionHead title="Topics" />
                <ul className="mt-2">
                  {CATEGORIES.map((c) => (
                    <li key={c.slug} className="border-b border-line">
                      <Link
                        to={`/?topic=${c.slug}`}
                        aria-current={topic?.slug === c.slug ? "page" : undefined}
                        className={`flex min-h-14 items-center justify-between gap-3 text-[1rem] font-semibold transition-colors hover:text-pine ${
                          topic?.slug === c.slug ? "text-pine" : "text-ink"
                        }`}
                      >
                        {c.name}
                        <span className="text-[0.8125rem] font-normal tabular-nums text-stone">
                          {counts[c.slug] || 0} {(counts[c.slug] || 0) === 1 ? "story" : "stories"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <WriteBox className="mt-10" />
              </div>
            </aside>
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
          <Masthead title="Food security news and research" dek={frontDek} onSearch={onSearch} />

          {/* Lead story and the next four headlines */}
          <section aria-label="Top stories" className="shell pt-8">
            <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <ArticleLead article={lead} />
              </div>
              {top.length > 0 && (
                <ul className="lg:col-span-4 lg:border-l lg:border-line lg:pl-10">
                  {top.map((a) => (
                    <li key={a.id} className="border-b border-line py-5 first:pt-0 last:border-0 max-lg:first:border-t max-lg:first:pt-5">
                      <ArticleHeadline article={a} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Latest */}
          {more.length > 0 && (
            <section aria-labelledby="latest" className="shell pt-16">
              <SectionHead id="latest" title="Latest stories">
                <a href={site.newsEvents} className="pb-1 text-[0.875rem] font-semibold text-pine underline-offset-4 hover:underline">
                  Newsletters and events
                </a>
              </SectionHead>
              <div className="mt-6 grid gap-x-7 sm:gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {more.slice(0, moreVisible).map((a) => (
                  <ArticleCard key={a.id} article={a} />
                ))}
              </div>
              {more.length > moreVisible && (
                <div className="mt-10 border-t border-line pt-6 text-center">
                  <button onClick={() => setMoreVisible((v) => v + MORE_STEP)} className="btn btn-secondary">
                    Load more stories
                  </button>
                </div>
              )}
            </section>
          )}

          {/* By topic */}
          {byTopic.length > 0 && (
            <section aria-labelledby="by-topic" className="shell pt-16">
              <SectionHead id="by-topic" title="By topic" />
              <div className="mt-6 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {byTopic.map((c) => (
                  <div key={c.slug}>
                    <h3 className="border-b border-line pb-3">
                      <Link to={`/?topic=${c.slug}`} className="group inline-flex items-center gap-1.5 font-display text-[1.25rem] font-semibold text-ink hover:text-pine">
                        {c.name}
                        <ChevronRight className="size-4 text-stone transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </h3>
                    <ul>
                      {c.stories.map((a) => (
                        <li key={a.id} className="border-b border-line py-4">
                          <Link to={storyPath(a)} className="group block">
                            <span className="block font-display text-[1.0625rem] font-semibold leading-[1.3] text-ink transition-colors group-hover:text-pine">
                              {a.title}
                            </span>
                            <Meta article={a} readTime={false} className="mt-1.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Call for posts */}
          <section aria-label="Write for us" className="shell pb-20 pt-16">
            <WriteBox wide />
          </section>
        </main>
      )}

      <SiteFooter />
    </div>
  );
};

export default Homepage;
