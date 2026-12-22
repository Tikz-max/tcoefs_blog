import { Link } from "react-router-dom";
import { COVER_SIZES } from "../../lib/image";
import { ChevronRight } from "lucide-react";
import Cover from "./Cover";
import { articleDate, categorySlug } from "../../lib/content";
import { site } from "../../lib/site";

/**
 * Story headline: a deep-green band with the breadcrumb, headline and
 * standfirst. When the story has a cover photo, the band runs deeper so the
 * photo can sit across its lower edge.
 */
export const ArticleHeader = ({ article, linked = true, overlap = false }) => {
  const slug = categorySlug(article.category);
  const Crumb = linked ? Link : "span";
  const crumbCls = "inline-flex min-h-8 items-center transition-colors hover:text-white";

  return (
    <header className="article-band text-white">
      <div className={`shell pt-10 md:pt-14 ${overlap ? "pb-[clamp(7rem,14vw,11rem)]" : "pb-12 md:pb-16"}`}>
        <nav className="no-print flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.875rem] text-white/65" aria-label="Breadcrumb">
          {linked && (
            <>
              <a href={site.home} className={crumbCls}>Home</a>
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
            </>
          )}
          <Crumb {...(linked ? { to: "/" } : {})} className={crumbCls}>Blog</Crumb>
          <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
          <Crumb {...(linked ? { to: `/?topic=${slug}` } : {})} className={`${crumbCls} font-medium text-lime`}>
            {article.category}
          </Crumb>
        </nav>

        <h1 className="mt-6 max-w-[26ch] font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.12] tracking-[-0.018em] text-white">
          {article.title || "Untitled story"}
        </h1>
        {article.excerpt && (
          <p className="mt-5 max-w-[62ch] text-[clamp(1.0625rem,1.3vw,1.1875rem)] leading-relaxed text-white/80">{article.excerpt}</p>
        )}
      </div>
    </header>
  );
};

/** The story's facts, as on a report: when, who, how long and what about. */
export const ArticleFacts = ({ article, linked = true }) => {
  const author = article.author?.trim();
  const slug = categorySlug(article.category);
  const Topic = linked ? Link : "span";
  const row = "grid gap-0.5";
  const term = "text-[0.8125rem] text-stone";
  const value = "text-[0.9375rem] font-medium leading-snug text-ink";
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-1 lg:gap-y-5">
      <div className={row}>
        <dt className={term}>Published</dt>
        <dd className={value}>
          <time dateTime={article.published_date || undefined}>{articleDate(article)}</time>
        </dd>
      </div>
      <div className={row}>
        <dt className={term}>Written by</dt>
        <dd className={value}>
          {author || "TCoEFS"}
          <span className="mt-0.5 block text-[0.8125rem] font-normal text-stone">
            {author && article.author_role ? article.author_role : "TETFund Centre of Excellence in Food Security"}
          </span>
        </dd>
      </div>
      {article.read_time && (
        <div className={row}>
          <dt className={term}>Reading time</dt>
          <dd className={value}>{article.read_time}</dd>
        </div>
      )}
      {article.category && (
        <div className={row}>
          <dt className={term}>Topic</dt>
          <dd className={value}>
            <Topic {...(linked ? { to: `/?topic=${slug}` } : {})} className="text-pine underline decoration-pine/40 underline-offset-4 hover:decoration-pine">
              {article.category}
            </Topic>
          </dd>
        </div>
      )}
    </dl>
  );
};

export const ArticleCover = ({ article }) =>
  article.card_image_url ? (
    <figure>
      <Cover
        src={article.card_image_url}
        alt={article.image_caption || article.title || ""}
        ratio="2 / 1"
        zoom={false}
        eager
        rounded="rounded-[6px]"
        sizes={COVER_SIZES}
        className="!aspect-[3/2] shadow-[0_24px_48px_-28px_rgb(12_31_22_/_0.5)] md:!aspect-[2/1]"
      />
      {article.image_caption && (
        <figcaption className="mt-3 max-w-[70ch] text-[0.875rem] leading-normal text-stone">
          {article.image_caption}
        </figcaption>
      )}
    </figure>
  ) : null;

export const ArticleBody = ({ html, fallback }) =>
  html ? (
    <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div className="prose-article">
      <p>{fallback}</p>
    </div>
  );
