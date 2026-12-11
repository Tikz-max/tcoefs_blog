import { useState } from "react";
import { DownloadCloud, Loader2 } from "lucide-react";
import { articlesApi, centreStoriesImported, storiesToImport } from "../../lib/articles";
import { articleDate } from "../../lib/content";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "./Toast";

/**
 * One-click import of the stories that ship with the blog (from the main
 * site's events and field notes) into the database, so the desk can edit,
 * unpublish or delete them like any other story. Hidden once imported.
 */
const ImportCentreStories = ({ articles, onDone }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(false);

  if (!articles) return null;
  const pending = storiesToImport(articles);
  if (!pending.length || (centreStoriesImported(articles) && !retry)) return null;

  const run = async () => {
    setBusy(true);
    const { imported, failed, error } = await articlesApi.importCentreStories(user?.id);
    setBusy(false);
    if (error) {
      toast(error.message || "The stories could not be imported. Please try again.", "error");
      return;
    }
    if (failed.length) {
      setRetry(true);
      toast(
        `${imported} imported, ${failed.length} not imported: ${failed[0].message || "unknown error"}. Try again, or ask your administrator.`,
        "error",
      );
    } else {
      setRetry(false);
      toast(`${imported} ${imported === 1 ? "story" : "stories"} imported. You can now edit them like any other story.`);
    }
    onDone?.();
  };

  const count = `${pending.length} ${pending.length === 1 ? "story" : "stories"}`;

  return (
    <section className="panel mt-8 border-brand/30 p-5 md:p-6" aria-labelledby="import-centre-stories">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-[640px]">
          <h2 id="import-centre-stories" className="font-serif text-xl font-semibold text-ink">
            Bring {count} from the main site into the desk
          </h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
            These are already on the blog, but the desk cannot edit them yet. Import them once to manage them here like
            any other story. Their web addresses stay the same.
          </p>
        </div>
        <button type="button" onClick={run} disabled={busy} className="btn btn-primary shrink-0">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <DownloadCloud size={16} />}
          {busy ? "Importing…" : `Import ${count}`}
        </button>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-[13.5px] font-semibold text-brand">See the stories</summary>
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {pending.map((s) => (
            <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5">
              <span className="min-w-0 text-[14px] font-medium text-ink">{s.title}</span>
              <span className="text-[12.5px] text-ink-3">
                {s.category} · {articleDate(s, { short: true })}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
};

export default ImportCentreStories;
