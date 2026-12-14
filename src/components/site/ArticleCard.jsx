import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Cover from "./Cover";
import { responsive } from "../../lib/image";
import { articleDate, categorySlug } from "../../lib/content";
import { storyPath } from "../../lib/slug";

/* Story cards in the main site's style (components/home/field-notes.tsx):
   24px radius, hairline border, photo first, pine meta, display headline. */

const dot = {
  news: "bg-cat-news",
  research: "bg-cat-research",
  training: "bg-cat-training",
  partnership: "bg-cat-partnership",
};

/** Topic label. On photographs it is a lime chip, as on the main site. */
export const Kicker = ({ category, className = "", onImage = false }) =>
  onImage ? (
    <span className={`inline-flex items-center rounded-full bg-lime px-3 py-1 text-[0.8rem] font-semibold text-[#0c1f16] ${className}`}>
      {category}
    </span>
  ) : (
    <span className={`inline-flex items-center gap-2 rounded-full bg-mist px-3 py-1 text-[0.8rem] font-semibold text-ink ${className}`}>
      <span className={`size-2 rounded-full ${dot[categorySlug(category)] || "bg-stone"}`} aria-hidden="true" />
      {category}
    </span>
  );

export const Meta = ({ article, className = "", light = false }) => (
  <p className={`flex flex-wrap items-center gap-x-2 text-[0.85rem] font-medium ${light ? "text-white/75" : "text-pine"} ${className}`}>
    <time dateTime={article.published_date || undefined}>{articleDate(article, { short: true })}</time>
    {article.read_time && (
      <>
        <span aria-hidden="true">·</span>
        <span>{article.read_time}</span>
      </>
    )}
  </p>
);

/** Standard card: photo on top, date, headline, optional summary. */
export const ArticleCard = ({ article, showExcerpt = true, className = "" }) => (
  <article className={`h-full ${className}`}>
    <Link to={storyPath(article)} className="card group flex h-full flex-col overflow-hidden">
      <Cover
        src={article.card_image_url}
        alt=""
        ratio="16 / 9"
        rounded="rounded-none"
        label={article.category}
      />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[0.85rem] font-medium text-pine">
          {article.category}
          <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
          <time dateTime={article.published_date || undefined}>{articleDate(article, { short: true })}</time>
        </p>
        <h3 className="mt-1.5 font-display text-[1.25rem] font-bold leading-snug tracking-[-0.02em] text-ink">
          <span className="link-draw">{article.title}</span>
        </h3>
        {showExcerpt && article.excerpt && (
          <p className="mt-2.5 line-clamp-3 text-[0.95rem] leading-relaxed text-stone">{article.excerpt}</p>
        )}
      </div>
    </Link>
  </article>
);

/** Lead story: a large photograph with the headline set over a dark fade. */
export const ArticleFeature = ({ article, className = "" }) => {
  const [stage, setStage] = useState(0);
  const has = article.card_image_url && stage < 2;
  const img = stage === 0 ? responsive(article.card_image_url, 1080) : { src: article.card_image_url };
  return (
    <article className={`h-full ${className}`}>
      <Link
        to={storyPath(article)}
        className="group relative flex h-full min-h-[26rem] flex-col justify-end overflow-hidden rounded-[24px] bg-forest text-white"
      >
        {has ? (
          <img
            src={img.src}
            srcSet={img.srcSet}
            sizes={img.srcSet ? "(min-width: 1024px) 60vw, 100vw" : undefined}
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onError={() => setStage((n) => (img.srcSet ? n + 1 : 2))}
            className="tile-img absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-1/4 -top-1/2 h-[160%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(200,245,106,0.16),transparent)]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden="true" />
        <div className="relative max-w-2xl p-6 sm:p-8">
          <Kicker category={article.category} onImage />
          <h3 className="display mt-4 text-[clamp(1.75rem,3vw,2.6rem)]">{article.title}</h3>
          {article.excerpt && <p className="mt-3 line-clamp-3 text-[1rem] leading-relaxed text-white/80">{article.excerpt}</p>}
          <Meta article={article} light className="mt-4" />
        </div>
      </Link>
    </article>
  );
};

/** Compact row: square thumbnail beside the date and headline. */
export const ArticleCompact = ({ article }) => (
  <Link to={storyPath(article)} className="card group flex h-full gap-4 p-4">
    <Cover
      src={article.card_image_url}
      alt=""
      ratio="1 / 1"
      rounded="rounded-2xl"
      sizes="96px"
      className="w-24 shrink-0"
    />
    <span className="min-w-0 py-0.5">
      <span className="block text-[0.8rem] font-medium text-pine">
        <time dateTime={article.published_date || undefined}>{articleDate(article, { short: true })}</time>
      </span>
      <span className="mt-1 line-clamp-3 block font-display text-[1.05rem] font-bold leading-snug tracking-[-0.01em] text-ink">
        <span className="link-draw">{article.title}</span>
      </span>
    </span>
  </Link>
);

/** Wide card for topic and search results. */
export const ArticleListItem = ({ article }) => (
  <article>
    <Link
      to={storyPath(article)}
      className="card group grid gap-5 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)] sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]"
    >
      <div className="order-2 flex min-w-0 flex-col px-1 pb-1 sm:order-1 sm:px-2 sm:py-2">
        <div>
          <Kicker category={article.category} />
        </div>
        <h3 className="mt-4 font-display text-[1.5rem] font-bold leading-[1.15] tracking-[-0.025em] text-ink md:text-[1.75rem]">
          <span className="link-draw">{article.title}</span>
        </h3>
        {article.excerpt && <p className="mt-3 line-clamp-3 max-w-[60ch] text-[1rem] leading-relaxed text-stone">{article.excerpt}</p>}
        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          <Meta article={article} />
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-colors group-hover:border-forest group-hover:bg-forest group-hover:text-lime" aria-hidden="true">
            <ArrowUpRight className="size-[1.125rem]" />
          </span>
        </div>
      </div>
      <Cover
        src={article.card_image_url}
        alt=""
        label={article.category}
        ratio="4 / 3"
        rounded="rounded-[18px]"
        className="order-1 sm:order-2"
      />
    </Link>
  </article>
);
