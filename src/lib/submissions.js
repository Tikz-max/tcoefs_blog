import { supabase, isDemo } from "./supabase";
import { site } from "./site";

// Guest blog submissions ("Write for us"). Stored in the submissions table
// (supabase/migrations/003_blog_submissions.sql) and reviewed in the desk.
// Until that table exists, writers are offered an email to the editors instead.

export const SUBMISSION_STATUSES = [
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
  { value: "published", label: "Published" },
];

export const LIMITS = { name: 120, email: 200, affiliation: 200, role: 120, phone: 40, title: 200, summary: 1200, body: 40000, url: 500 };

const clean = (v, max) => {
  const s = String(v ?? "").trim();
  return s ? s.slice(0, max) : null;
};

const demoInbox = [];

/** Shape the form into a row the database accepts. */
export const toSubmission = (form) => ({
  name: clean(form.name, LIMITS.name),
  email: clean(form.email, LIMITS.email)?.toLowerCase() ?? null,
  affiliation: clean(form.affiliation, LIMITS.affiliation),
  role: clean(form.role, LIMITS.role),
  phone: clean(form.phone, LIMITS.phone),
  title: clean(form.title, LIMITS.title),
  category: clean(form.category, 40),
  summary: clean(form.summary, LIMITS.summary),
  body: clean(form.body, LIMITS.body),
  draft_url: clean(form.draft_url, LIMITS.url),
  photos_url: clean(form.photos_url, LIMITS.url),
  original_work: !!form.original_work,
  agrees_to_edit: !!form.agrees_to_edit,
});

/** An email to the editors with the whole submission, for when the inbox is unavailable. */
export const submissionMailto = (row) => {
  const lines = [
    `Title: ${row.title || ""}`,
    `Topic: ${row.category || ""}`,
    "",
    `Name: ${row.name || ""}`,
    `Email: ${row.email || ""}`,
    row.affiliation && `Organisation: ${row.affiliation}`,
    row.role && `Role: ${row.role}`,
    row.phone && `Phone: ${row.phone}`,
    "",
    "Summary:",
    row.summary || "",
    "",
    row.draft_url && `Draft: ${row.draft_url}`,
    row.photos_url && `Photos: ${row.photos_url}`,
    row.body && "\nThe post:\n" + row.body,
  ].filter((l) => l !== null && l !== undefined && l !== false);
  // Email apps cut very long links; the body is trimmed and the writer can attach the rest.
  const body = lines.join("\n").slice(0, 1800);
  return `mailto:${site.deskEmail}?subject=${encodeURIComponent(`Blog submission: ${row.title || ""}`)}&body=${encodeURIComponent(body)}`;
};

export const submissionsApi = {
  /**
   * Send a submission: by email to the Centre's inbox (api/submit), and into
   * the desk's Submissions inbox when that table exists. Returns { ok },
   * { error } for a problem the writer can fix, or { unavailable } when
   * neither route works, so the page can offer an email instead.
   */
  async send(row) {
    if (isDemo) {
      demoInbox.unshift({ ...row, id: crypto.randomUUID(), created_at: new Date().toISOString(), status: "new" });
      return { ok: true };
    }
    let emailed = false;
    try {
      const r = await fetch("/api/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row) });
      if (r.ok) emailed = true;
      else if (r.status === 400 || r.status === 429) {
        const j = await r.json().catch(() => ({}));
        return { error: { message: j.error || "Please check the form and try again." } };
      }
    } catch {
      /* fall through to the inbox */
    }
    // Readers cannot read submissions back, so ask for no row in return.
    const { error } = await supabase.from("submissions").insert(row);
    if (!error || emailed) return { ok: true };
    const missing = /relation .*submissions.* does not exist|could not find the table|schema cache/i.test(error.message || "") || error.code === "42P01" || error.code === "PGRST205";
    return { error, unavailable: true, tableMissing: missing };
  },

  async list() {
    if (isDemo) return { data: demoInbox, error: null };
    const { data, error } = await supabase.from("submissions").select("*").order("created_at", { ascending: false }).limit(500);
    return { data: data || [], error };
  },

  async update(id, patch) {
    if (isDemo) {
      const i = demoInbox.findIndex((s) => s.id === id);
      if (i >= 0) demoInbox[i] = { ...demoInbox[i], ...patch };
      return { error: null };
    }
    const { error } = await supabase.from("submissions").update(patch).eq("id", id);
    return { error };
  },

  async remove(id) {
    if (isDemo) {
      const i = demoInbox.findIndex((s) => s.id === id);
      if (i >= 0) demoInbox.splice(i, 1);
      return { error: null };
    }
    const { error } = await supabase.from("submissions").delete().eq("id", id);
    return { error };
  },
};
