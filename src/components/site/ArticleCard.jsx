import { Link } from "react-router-dom";
import Cover from "./Cover";
import { articleDate } from "../../lib/content";
import { storyPath } from "../../lib/slug";

/* Story blocks in a newspaper's manner: square-cornered photographs, a small
   topic label, serif headlines, and hairline rules in place of card boxes. */

/** Topic label above a headline. */
export const Label = ({ children, className = "" }) => (
  <p className={`text-[0.8125rem] font-semibold leading-none text-pine ${className}`}>{children}</p>
);

/** Date and reading time, small and quiet. */
export const Meta = ({ article, className = "", readTime = true }) => (
  <p className={`flex flex-wrap items-center gap-x-1.5 text-[0.8125rem] text-stone ${className}`}>
    <time dateTime={article.published_date || undefined}>{articleDate(article, { short: true })}</time>
    {readTime && article.read_time && (
      <>
        <span aria-hidden="true">·</span>
        <span>{article.read_time}</span>
      </>
    )}
  </p>
);

const headline = "font-display font-semibold text-ink transition-colors group-hover:text-pine";

/** Front-page lead: the headline and summary beside a large photograph. */
export const ArticleLead = ({ article }) => (
  <article>
    <Link to={storyPath(article)} className="group grid gap-x-7 gap-y-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Cover
        src={article.card_image_url}
        alt=""
        ratio="3 / 2"
        eager
        label={article.category}
        sizes="(min-width: 1024px) 480px, (min-width: 768px) 60vw, 100vw"
        className="md:order-2"
      />
      <div className="min-w-0 md:order-1">
        <Label>{article.category}</Label>
        <h3 className={`${headline} mt-2.5 text-[clamp(1.625rem,2.3vw,2rem)] leading-[1.15] tracking-[-0.01em]`}>
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="mt-3 line-clamp-5 text-[1rem] leading-relaxed text-ink-2">{article.excerpt}</p>
        )}
        <Meta article={article} className="mt-4" />
      </div>
    </Link>
  </article>
);

/**
 * Standard story: photograph on top, label, headline, optional summary, date.
 * On phones it becomes a compact row with a small photograph on the right.
 */
export const ArticleCard = ({ article, showExcerpt = true, className = "" }) => (
  <article className={`h-full max-sm:border-b max-sm:border-line max-sm:py-5 ${className}`}>
    <Link
      to={storyPath(article)}
      className="group grid h-full grid-cols-[minmax(0,1fr)_6.5rem] content-start gap-x-4 sm:flex sm:flex-col"
    >
      <Cover
        src={article.card_image_url}
        alt=""
        ratio="3 / 2"
        label={article.category}
        sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 104px"
        className="max-sm:col-start-2 max-sm:row-span-4 max-sm:row-start-1 max-sm:!aspect-square max-sm:self-start"
      />
      <Label className="sm:mt-4">{article.category}</Label>
      <h3 className={`${headline} mt-2 text-[1.0625rem] leading-[1.25] sm:text-[1.1875rem]`}>{article.title}</h3>
      {showExcerpt && article.excerpt && (
        <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-stone max-sm:hidden">{article.excerpt}</p>
      )}
      <Meta article={article} readTime={false} className="mt-2 sm:mt-3" />
    </Link>
  </article>
);

/** Headline row for a column of stories, with a small photograph on the right. */
export const ArticleHeadline = ({ article, thumb = true }) => (
  <article>
    <Link to={storyPath(article)} className="group flex gap-4">
      <div className="min-w-0 flex-1">
        <Label>{article.category}</Label>
        <h3 className={`${headline} mt-2 text-[1.0625rem] leading-[1.3]`}>{article.title}</h3>
        <Meta article={article} readTime={false} className="mt-2" />
      </div>
      {thumb && (
        <Cover
          src={article.card_image_url}
          alt=""
          ratio="1 / 1"
          sizes="96px"
          className="w-20 shrink-0 self-start sm:w-24"
        />
      )}
    </Link>
  </article>
);

/** Topic and search results: photograph on the left, text on the right. */
export const ArticleListItem = ({ article }) => (
  <article className="border-b border-line py-7 first:pt-0">
    <Link
      to={storyPath(article)}
      className="group grid gap-5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-7"
    >
      <Cover src={article.card_image_url} alt="" label={article.category} ratio="3 / 2" sizes="(min-width: 640px) 272px, 100vw" />
      <div className="min-w-0">
        <Label>{article.category}</Label>
        <h3 className={`${headline} mt-2.5 text-[1.375rem] leading-[1.2] md:text-[1.5rem]`}>{article.title}</h3>
        {article.excerpt && <p className="mt-2.5 line-clamp-3 max-w-[64ch] text-[0.975rem] leading-relaxed text-stone">{article.excerpt}</p>}
        <Meta article={article} className="mt-3" />
      </div>
    </Link>
  </article>
);
