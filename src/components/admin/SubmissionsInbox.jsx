import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Inbox, Loader2, Mail, PenSquare, Trash2 } from "lucide-react";
import { SUBMISSION_STATUSES, submissionsApi } from "../../lib/submissions";
import { useToast } from "./Toast";

const DRAFT_KEY = "tcoefs-editor-draft";

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Plain text from the form becomes paragraphs the editor understands. */
const toHtml = (text) =>
  String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");

const fmt = (iso) => {
  try {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};

const statusTone = {
  new: "bg-lime text-forest",
  reviewing: "bg-gold-soft text-ink",
  accepted: "bg-brand-soft text-brand",
  declined: "bg-muted text-ink-3",
  published: "bg-forest text-white",
};

const SubmissionsInbox = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [rows, setRows] = useState(null);
  const [missing, setMissing] = useState(false);
  const [filter, setFilter] = useState("open");
  const [openId, setOpenId] = useState(null);
  const [notes, setNotes] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await submissionsApi.list();
    if (error) {
      const gone = error.code === "42P01" || error.code === "PGRST205" || /submissions|schema cache/i.test(error.message || "");
      setMissing(gone);
      if (!gone) toast("Submissions could not be loaded.", "error");
    }
    setRows(data || []);
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c = { open: 0, all: rows?.length || 0 };
    for (const r of rows || []) {
      c[r.status] = (c[r.status] || 0) + 1;
      if (r.status === "new" || r.status === "reviewing" || r.status === "accepted") c.open += 1;
    }
    return c;
  }, [rows]);

  const shown = useMemo(() => {
    const list = rows || [];
    if (filter === "all") return list;
    if (filter === "open") return list.filter((r) => ["new", "reviewing", "accepted"].includes(r.status));
    return list.filter((r) => r.status === filter);
  }, [rows, filter]);

  const current = rows?.find((r) => r.id === openId) || null;

  const open = (r) => {
    setOpenId(r.id === openId ? null : r.id);
    setNotes(r.editor_notes || "");
    // Opening a new submission marks it as being read.
    if (r.id !== openId && r.status === "new") setStatus(r, "reviewing", { quiet: true });
  };

  const setStatus = async (r, status, { quiet } = {}) => {
    const { error } = await submissionsApi.update(r.id, { status });
    if (error) return toast("The status could not be changed.", "error");
    setRows((list) => list.map((x) => (x.id === r.id ? { ...x, status } : x)));
    if (!quiet) toast(`Marked as ${SUBMISSION_STATUSES.find((s) => s.value === status)?.label.toLowerCase()}.`);
  };

  const saveNotes = async () => {
    if (!current) return;
    const value = notes.trim() || null;
    const { error } = await submissionsApi.update(current.id, { editor_notes: value });
    if (error) return toast("Notes could not be saved.", "error");
    setRows((list) => list.map((x) => (x.id === current.id ? { ...x, editor_notes: value } : x)));
    toast("Notes saved.");
  };

  const startDraft = async (r) => {
    const byline = [r.role, r.affiliation].filter(Boolean).join(", ");
    const draft = {
      title: r.title || "",
      excerpt: (r.summary || "").slice(0, 300),
      content: toHtml(r.body) || (r.draft_url ? `<p>Draft: <a href="${escapeHtml(r.draft_url)}">${escapeHtml(r.draft_url)}</a></p>` : ""),
      author: r.name || "",
      author_role: byline,
      tags: r.category ? [r.category] : [],
      status: "draft",
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      return toast("Your browser blocked the draft. Copy the text by hand.", "error");
    }
    if (r.status !== "accepted" && r.status !== "published") await setStatus(r, "accepted", { quiet: true });
    navigate("/admin/articles/new");
  };

  const remove = async () => {
    setBusy(true);
    const { error } = await submissionsApi.remove(confirm.id);
    setBusy(false);
    if (error) return toast("The submission could not be deleted.", "error");
    setRows((list) => list.filter((x) => x.id !== confirm.id));
    if (openId === confirm.id) setOpenId(null);
    setConfirm(null);
    toast("Submission deleted.");
  };

  const replyLink = (r) =>
    `mailto:${r.email}?subject=${encodeURIComponent(`Your post for the TCoEFS Blog: ${r.title || ""}`)}&body=${encodeURIComponent(`Dear ${r.name || ""},\n\nThank you for sending "${r.title || "your post"}" to the TCoEFS Blog.\n\n`)}`;

  const FILTERS = [
    { value: "open", label: "To do" },
    ...SUBMISSION_STATUSES,
    { value: "all", label: "All" },
  ];

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 md:px-8 md:py-10">
      <p className="kicker !text-ink-3">Editorial desk</p>
      <h1 className="headline mt-2 text-[34px] md:text-[42px]">Submissions</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-2">
        Posts sent through the <a href="/write-for-us" target="_blank" rel="noreferrer" className="font-semibold text-pine underline underline-offset-2">Write for us</a> page.
        Open one to read it, keep notes, reply to the writer, or turn it into a draft story.
      </p>

      {missing ? (
        <div className="panel mt-7 p-6">
          <h2 className="font-serif text-xl font-semibold">The submissions inbox is not set up yet</h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
            Until it is, the Write for us page asks writers to email their post to the Centre. To switch the inbox on, run
            <code className="mx-1 rounded bg-muted px-1.5 py-0.5 text-[13px]">supabase/migrations/003_blog_submissions.sql</code>
            in the Supabase SQL editor, then add each editor's email to the <code className="rounded bg-muted px-1.5 py-0.5 text-[13px]">blog_editors</code> table.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Filter submissions">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                role="tab"
                aria-selected={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-[13.5px] font-semibold transition-colors ${
                  filter === f.value ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-2 hover:border-ink-3"
                }`}
              >
                {f.label}
                <span className={`text-[12px] ${filter === f.value ? "text-white/70" : "text-ink-3"}`}>{counts[f.value] || 0}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            {rows === null && (
              <div className="panel flex items-center gap-2 p-6 text-ink-2"><Loader2 size={16} className="animate-spin" /> Loading submissions</div>
            )}
            {rows && shown.length === 0 && (
              <div className="panel flex flex-col items-center gap-2 p-10 text-center text-ink-2">
                <Inbox size={28} className="text-ink-3" />
                <p>{rows.length === 0 ? "No submissions yet. Share the Write for us page to invite posts." : "Nothing here."}</p>
              </div>
            )}
            {shown.map((r) => {
              const isOpen = r.id === openId;
              return (
                <article key={r.id} className="panel overflow-hidden">
                  <button onClick={() => open(r)} aria-expanded={isOpen} className="flex w-full flex-col gap-1.5 p-4 text-left hover:bg-muted/50 sm:flex-row sm:items-center sm:gap-4">
                    <span className={`w-fit rounded-full px-2.5 py-0.5 text-[12px] font-bold ${statusTone[r.status] || "bg-muted"}`}>
                      {SUBMISSION_STATUSES.find((s) => s.value === r.status)?.label || r.status}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{r.title || "Untitled"}</span>
                      <span className="block truncate text-[13.5px] text-ink-2">
                        {r.name}{r.affiliation ? `, ${r.affiliation}` : ""}{r.category ? ` · ${r.category}` : ""}
                      </span>
                    </span>
                    <span className="text-[13px] text-ink-3">{fmt(r.created_at)}</span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-line p-4 md:p-6">
                      <dl className="grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2">
                        <div><dt className="text-ink-3">Writer</dt><dd className="text-ink">{r.name}{r.role ? `, ${r.role}` : ""}</dd></div>
                        <div><dt className="text-ink-3">Organisation</dt><dd className="text-ink">{r.affiliation || "Not given"}</dd></div>
                        <div><dt className="text-ink-3">Email</dt><dd><a className="break-all text-pine underline underline-offset-2" href={`mailto:${r.email}`}>{r.email}</a></dd></div>
                        <div><dt className="text-ink-3">Phone</dt><dd className="text-ink">{r.phone || "Not given"}</dd></div>
                      </dl>

                      <h3 className="mt-5 text-[12px] font-bold uppercase tracking-[0.12em] text-ink-2">Summary</h3>
                      <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-ink">{r.summary}</p>

                      {(r.draft_url || r.photos_url) && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {r.draft_url && <a href={r.draft_url} target="_blank" rel="noreferrer noopener" className="btn btn-secondary"><ExternalLink size={15} /> Open the draft</a>}
                          {r.photos_url && <a href={r.photos_url} target="_blank" rel="noreferrer noopener" className="btn btn-secondary"><ExternalLink size={15} /> Open the photos</a>}
                        </div>
                      )}

                      {r.body && (
                        <>
                          <h3 className="mt-5 text-[12px] font-bold uppercase tracking-[0.12em] text-ink-2">
                            The post <span className="font-medium normal-case tracking-normal text-ink-3">· {r.body.trim().split(/\s+/).length.toLocaleString()} words</span>
                          </h3>
                          <div className="mt-2 max-h-[420px] overflow-y-auto whitespace-pre-line rounded-md border border-line bg-mist/40 p-4 text-[15px] leading-relaxed text-ink">{r.body}</div>
                        </>
                      )}

                      <label htmlFor={`notes-${r.id}`} className="field-label mt-5 block">Notes for the editors</label>
                      <textarea id={`notes-${r.id}`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="field !h-auto py-2" placeholder="Only editors see these." />
                      <button onClick={saveNotes} className="btn btn-secondary mt-2">Save notes</button>

                      <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <label htmlFor={`status-${r.id}`} className="text-[13.5px] font-semibold text-ink-2">Status</label>
                          <select id={`status-${r.id}`} value={r.status} onChange={(e) => setStatus(r, e.target.value)} className="field !w-auto">
                            {SUBMISSION_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <a href={replyLink(r)} className="btn btn-secondary"><Mail size={15} /> Reply</a>
                          <button onClick={() => startDraft(r)} className="btn btn-primary"><PenSquare size={15} /> Start a draft story</button>
                          <button onClick={() => setConfirm(r)} className="btn btn-secondary !text-danger" aria-label={`Delete ${r.title}`}><Trash2 size={15} /></button>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      {confirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="alertdialog" aria-modal="true" onClick={() => !busy && setConfirm(null)}>
          <div className="animate-fade-in w-full max-w-md rounded-xl bg-surface p-6 shadow-pop" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-serif text-2xl font-semibold">Delete this submission?</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
              <strong className="text-ink">{confirm.title}</strong> from {confirm.name} will be removed from the inbox. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setConfirm(null)} disabled={busy} className="btn btn-secondary">Cancel</button>
              <button onClick={remove} disabled={busy} className="btn btn-danger">
                {busy && <Loader2 size={15} className="animate-spin" />} Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionsInbox;
