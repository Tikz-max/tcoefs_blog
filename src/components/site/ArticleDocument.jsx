import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Cover from "./Cover";
import { Kicker } from "./ArticleCard";
import { articleDate, categorySlug } from "../../lib/content";
import { site } from "../../lib/site";

/** Story headline block: breadcrumb, topic, display title, standfirst, byline. */
export const ArticleHeader = ({ article, linked = true }) => {
  const author = article.author?.trim();
  const slug = categorySlug(article.category);
  const Crumb = linked ? Link : "span";
  const crumbCls = "inline-flex min-h-8 items-center hover:text-ink";

  return (
    <header>
      <nav className="no-print flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.875rem] text-stone" aria-label="Breadcrumb">
        {linked && (
          <>
            <a href={site.home} className={crumbCls}>Home</a>
            <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
          </>
        )}
        <Crumb {...(linked ? { to: "/" } : {})} className={crumbCls}>Blog</Crumb>
        <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
        <Crumb {...(linked ? { to: `/?topic=${slug}` } : {})} className={`${crumbCls} font-medium text-pine`}>
          {article.category}
        </Crumb>
      </nav>

      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Kicker category={article.category} />
        <span className="text-[0.875rem] text-stone">
          <time dateTime={article.published_date || undefined}>{articleDate(article)}</time>
          {article.read_time && (
            <>
              <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
              {article.read_time}
            </>
          )}
        </span>
      </div>

      <h1 className="display mt-5 max-w-[22ch] text-[clamp(2.1rem,4.6vw,3.75rem)] !leading-[1.06] text-ink">
        {article.title || "Untitled story"}
      </h1>
      {article.excerpt && (
        <p className="lede mt-6 max-w-[60ch] text-stone">{article.excerpt}</p>
      )}

      <div className="mt-8 flex items-center gap-3 border-y border-line py-4">
        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-forest">
          {author ? (
            <span className="font-display text-[1.05rem] font-bold text-lime">{author.charAt(0).toUpperCase()}</span>
          ) : (
            <span className="grid size-full place-items-center bg-white p-1 shadow-[inset_0_0_0_1px_rgb(12_31_22_/_0.08)]">
              <img src="/tcoefs-logo.png" alt="" className="h-auto w-full" />
            </span>
          )}
        </span>
        <div className="min-w-0 leading-snug">
          <p className="text-[0.95rem] font-semibold text-ink">{author || "TCoEFS"}</p>
          <p className="text-[0.85rem] text-stone">
            {author && article.author_role ? article.author_role : "TETFund Centre of Excellence in Food Security"}
          </p>
        </div>
      </div>
    </header>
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
        rounded="rounded-[24px]"
        label={article.category}
        sizes="(min-width: 1280px) 1200px, 100vw"
        className="!aspect-[3/2] md:!aspect-[2/1]"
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
