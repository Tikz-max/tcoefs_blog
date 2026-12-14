import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileText, Loader2, Mail, PenLine, Search, Send, Sparkles, Users } from "lucide-react";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { site } from "../lib/site";
import { LIMITS, submissionMailto, submissionsApi, toSubmission } from "../lib/submissions";

const THEMES = [
  "Climate-smart agriculture",
  "Livestock, animal health and genetics",
  "Crops, seed systems and soils",
  "Nutrition and diets",
  "Post-harvest, processing and markets",
  "Agribusiness and youth in agriculture",
  "Policy and food systems",
  "Stories from farms and communities",
];

const WHO = [
  "Researchers and lecturers",
  "Postgraduate and undergraduate students",
  "Farmers, herders and cooperatives",
  "Extension workers and veterinarians",
  "Agripreneurs and processors",
  "Partners, NGOs and policy makers",
];

const GUIDE = [
  ["Length", "600 to 1,500 words. Shorter is fine if it is clear."],
  ["Style", "Plain English for a general reader. Explain technical terms, keep paragraphs short, and lead with what is new."],
  ["Evidence", "Link to the studies, data or reports you rely on. Say where figures come from."],
  ["Original", "Your own work, not published elsewhere. Tell us about any conflict of interest."],
  ["Photos", "Up to five, with a caption and credit for each. You must have permission to share them, including from people pictured."],
  ["Respect", "No promotion of products, no political campaigning, and nothing that identifies a farmer or community without their consent."],
];

const STEPS = [
  [PenLine, "Send your post", "Paste it in the form below or share a link to a Google Doc or Word file."],
  [Search, "We review it", "The editorial team reads every submission and may suggest changes."],
  [FileText, "We edit together", "We edit for length and clarity and agree the final version with you."],
  [Sparkles, "We publish", "Your post appears on the blog with your name, and we share it on our channels."],
];

const empty = {
  name: "", email: "", affiliation: "", role: "", phone: "",
  title: "", category: "", summary: "", body: "", draft_url: "", photos_url: "",
  original_work: false, agrees_to_edit: false, website: "",
};

const Field = ({ id, label, hint, error, children, optional }) => (
  <div>
    <label htmlFor={id} className="field-label">
      {label} {optional && <span className="font-normal text-ink-3">(optional)</span>}
    </label>
    {children}
    {hint && !error && <p className="field-hint">{hint}</p>}
    {error && <p role="alert" className="mt-1.5 text-[13px] text-danger">{error}</p>}
  </div>
);

const SubmissionForm = () => {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | sent | fallback | error
  const [fallback, setFallback] = useState("");
  const [problem, setProblem] = useState("");
  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S{2,}$/.test(form.email.trim())) e.email = "Please enter an email address we can reply to.";
    if (form.title.trim().length < 5) e.title = "Please give your post a working title.";
    if (form.summary.trim().length < 20) e.summary = "Please describe your post in a sentence or two.";
    const url = (v) => !v.trim() || /^https?:\/\/\S+$/i.test(v.trim());
    if (!form.body.trim() && !form.draft_url.trim()) e.body = "Paste your post here, or add a link to your draft below.";
    if (!url(form.draft_url)) e.draft_url = "The link should start with https://";
    if (!url(form.photos_url)) e.photos_url = "The link should start with https://";
    if (!form.original_work) e.original_work = "Please confirm this is your own, unpublished work.";
    if (!form.agrees_to_edit) e.agrees_to_edit = "Please confirm you are happy for us to edit and publish it.";
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`wfu-${first}`)?.focus();
    return !first;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (form.website) return setState("sent"); // A field people cannot see: only robots fill it in.
    if (!validate()) return;
    setState("sending");
    const row = toSubmission(form);
    const { ok, unavailable, error } = await submissionsApi.send(row);
    if (ok) {
      setState("sent");
      setForm(empty);
      return;
    }
    setFallback(submissionMailto(row));
    setProblem(!unavailable && error?.message ? error.message : "");
    setState(unavailable ? "fallback" : "error");
  };

  if (state === "sent") {
    return (
      <div className="panel p-8 text-center sm:p-10" role="status">
        <CheckCircle2 size={40} className="mx-auto text-pine" />
        <h3 className="display display-md mt-4 text-ink">Thank you. Your post is with the editors.</h3>
        <p className="mx-auto mt-3 max-w-lg text-[1rem] leading-relaxed text-stone">
          We read every submission and will reply to the email address you gave us. If you have questions meanwhile, write to{" "}
          <a className="font-semibold text-pine underline underline-offset-4" href={`mailto:${site.deskEmail}`}>{site.deskEmail}</a>.
        </p>
        <button type="button" onClick={() => setState("idle")} className="btn btn-secondary mt-6">Send another post</button>
      </div>
    );
  }

  const field = (k, extra = {}) => ({ id: `wfu-${k}`, value: form[k], onChange: set(k), className: "field", "aria-invalid": !!errors[k] || undefined, ...extra });

  return (
    <form onSubmit={submit} noValidate className="panel space-y-8 p-5 sm:p-8">
      <fieldset className="space-y-5">
        <legend className="font-display text-[1.25rem] font-bold text-ink">About you</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="wfu-name" label="Full name" error={errors.name}>
            <input {...field("name", { autoComplete: "name", maxLength: LIMITS.name, required: true })} />
          </Field>
          <Field id="wfu-email" label="Email" error={errors.email}>
            <input {...field("email", { type: "email", autoComplete: "email", maxLength: LIMITS.email, required: true })} />
          </Field>
          <Field id="wfu-affiliation" label="Organisation or institution" optional>
            <input {...field("affiliation", { autoComplete: "organization", maxLength: LIMITS.affiliation, placeholder: "e.g. University of Jos" })} />
          </Field>
          <Field id="wfu-role" label="Your role" optional>
            <input {...field("role", { maxLength: LIMITS.role, placeholder: "e.g. MSc student, farmer, extension officer" })} />
          </Field>
          <Field id="wfu-phone" label="Phone or WhatsApp" optional>
            <input {...field("phone", { type: "tel", autoComplete: "tel", maxLength: LIMITS.phone })} />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-display text-[1.25rem] font-bold text-ink">Your post</legend>
        <Field id="wfu-title" label="Working title" error={errors.title}>
          <input {...field("title", { maxLength: LIMITS.title, required: true })} />
        </Field>
        <Field id="wfu-category" label="Theme" optional>
          <select {...field("category")}>
            <option value="">Choose the closest theme</option>
            {THEMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field id="wfu-summary" label="In a sentence or two, what is it about?" error={errors.summary} hint="This helps the editors read it with the right eyes.">
          <textarea {...field("summary", { rows: 3, maxLength: LIMITS.summary, required: true })} />
        </Field>
        <Field id="wfu-body" label="The post" error={errors.body} hint="Paste the full text. Or leave this empty and add a link to your draft below.">
          <textarea {...field("body", { rows: 12, maxLength: LIMITS.body })} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="wfu-draft_url" label="Link to your draft" optional error={errors.draft_url} hint="A Google Doc, OneDrive or Dropbox link anyone with the link can view.">
            <input {...field("draft_url", { type: "url", inputMode: "url", maxLength: LIMITS.url, placeholder: "https://" })} />
          </Field>
          <Field id="wfu-photos_url" label="Link to photos" optional error={errors.photos_url} hint="A shared folder with your photos, captions and credits.">
            <input {...field("photos_url", { type: "url", inputMode: "url", maxLength: LIMITS.url, placeholder: "https://" })} />
          </Field>
        </div>
      </fieldset>

      {/* Robots fill in every field; people never see this one. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="wfu-website">Website</label>
        <input id="wfu-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>

      <fieldset className="space-y-3">
        <legend className="sr-only">Confirmations</legend>
        {[
          ["original_work", "This is my own work and has not been published elsewhere."],
          ["agrees_to_edit", "I am happy for the TCoEFS editorial team to edit it and, if accepted, to publish it on the blog and share it with my name. I keep the copyright."],
        ].map(([k, text]) => (
          <div key={k}>
            <label className="flex cursor-pointer items-start gap-3 text-[0.95rem] leading-relaxed text-ink">
              <input id={`wfu-${k}`} type="checkbox" checked={form[k]} onChange={set(k)} className="mt-1 size-5 shrink-0 accent-[var(--color-brand-fill)]" aria-invalid={!!errors[k] || undefined} />
              <span>{text}</span>
            </label>
            {errors[k] && <p role="alert" className="ml-8 mt-1 text-[13px] text-danger">{errors[k]}</p>}
          </div>
        ))}
      </fieldset>

      {(state === "fallback" || state === "error") && (
        <div role="alert" className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-[0.95rem] leading-relaxed text-ink">
          {state === "fallback"
            ? "Your post could not be sent from this page just now. Please send it to the editors by email instead: the button below opens your email app with your details filled in. Attach your draft and photos."
            : problem || "Your post could not be sent just now. Please try again, or send it to the editors by email."}
          <a href={fallback} className="btn btn-primary mt-3 flex w-full sm:inline-flex sm:w-auto">
            <Mail size={16} /> Email it to the editors
          </a>
        </div>
      )}

      <div className="flex flex-col-reverse gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.875rem] text-stone">
          We use your details only to reply about your post. Questions? <a className="font-semibold text-pine underline underline-offset-4" href={`mailto:${site.deskEmail}`}>{site.deskEmail}</a>
        </p>
        <button type="submit" disabled={state === "sending"} className="btn btn-primary btn-lg shrink-0">
          {state === "sending" ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          {state === "sending" ? "Sending…" : "Send to the editors"}
        </button>
      </div>
    </form>
  );
};

const WriteForUs = () => {
  useDocumentMeta(
    "Write for the TCoEFS Blog: Call for Blog Posts on Food Security in Nigeria",
    "Researchers, students, farmers and practitioners: share your work on food security in Nigeria. Guidelines and how to send a blog post to the TCoEFS editorial team, University of Jos.",
    { path: "/write-for-us" },
  );

  return (
    <div className="min-h-screen bg-paper">
      <SiteHeader />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <section className="relative isolate overflow-hidden bg-forest text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -right-1/4 -top-1/2 -z-10 h-[160%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(200,245,106,0.16),transparent)]" />
          <div className="shell pb-14 pt-12 sm:pb-20 sm:pt-16">
            <nav aria-label="Breadcrumb" className="text-[0.9rem] text-white/70">
              <Link to="/" className="hover:text-white">Blog</Link> <span aria-hidden="true">/</span> <span className="text-lime">Write for us</span>
            </nav>
            <p className="mt-6 text-[0.95rem] font-medium text-lime">Call for blog posts</p>
            <h1 className="display mt-3 max-w-4xl text-[clamp(2.5rem,6vw,5rem)] !leading-[0.98] !tracking-[-0.045em]">
              Write for the TCoEFS Blog
            </h1>
            <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-white/80 sm:text-[1.125rem]">
              Have research, an idea or a story from the field about food security in Nigeria? Share it with the people working on it.
              We welcome posts from researchers, students, farmers and practitioners.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#submit" className="btn btn-lime btn-lg">Send a post <ArrowRight size={18} /></a>
              <a href="#guidelines" className="btn btn-outline-light btn-lg">Read the guidelines</a>
            </div>
          </div>
        </section>

        <section aria-labelledby="what" className="py-16 sm:py-24">
          <div className="shell grid gap-12 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-pine">What we publish</p>
              <h2 id="what" className="display mt-3 text-[clamp(2rem,4vw,3rem)] text-ink">Food security, from the lab to the market</h2>
              <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
                {THEMES.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-[1rem] text-ink">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-pine" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[1rem] leading-relaxed text-stone">
                Research findings in plain language, practical lessons, analysis of a policy or market, and first-hand stories all work well.
              </p>
            </div>
            <div className="rounded-2xl bg-mist p-6 sm:p-8">
              <p className="flex items-center gap-2 eyebrow text-pine"><Users size={16} aria-hidden="true" /> Who can write</p>
              <ul className="mt-5 space-y-3">
                {WHO.map((w) => <li key={w} className="border-b border-line pb-3 text-[1.0625rem] font-medium text-ink last:border-0 last:pb-0">{w}</li>)}
              </ul>
              <p className="mt-5 text-[0.95rem] leading-relaxed text-stone">You do not need to be part of the Centre. First-time writers are welcome: we will help you shape your post.</p>
            </div>
          </div>
        </section>

        <section id="guidelines" aria-labelledby="guide" className="scroll-mt-24 bg-mist py-16 sm:py-24">
          <div className="shell">
            <p className="eyebrow text-pine">Guidelines</p>
            <h2 id="guide" className="display mt-3 text-[clamp(2rem,4vw,3rem)] text-ink">Before you send</h2>
            <dl className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
              {GUIDE.map(([k, v]) => (
                <div key={k} className="border-t-2 border-pine pt-4">
                  <dt className="font-display text-[1.25rem] font-bold text-ink">{k}</dt>
                  <dd className="mt-2 text-[1rem] leading-relaxed text-stone">{v}</dd>
                </div>
              ))}
            </dl>

            <h3 className="display mt-16 text-[1.75rem] text-ink">How it works</h3>
            <ol className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => { const [Icon, t, d] = step; return (
                <li key={t} className="panel p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-forest text-lime"><Icon size={18} aria-hidden="true" /></span>
                    <span className="text-[0.85rem] font-semibold text-pine">Step {i + 1}</span>
                  </div>
                  <p className="mt-4 font-display text-[1.2rem] font-bold text-ink">{t}</p>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-stone">{d}</p>
                </li>
              ); })}
            </ol>
          </div>
        </section>

        <section id="submit" aria-labelledby="send" className="scroll-mt-24 py-16 sm:py-24">
          <div className="shell grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-pine">Submit</p>
              <h2 id="send" className="display mt-3 text-[clamp(2rem,4vw,3rem)] text-ink">Send your post</h2>
              <p className="mt-4 text-[1rem] leading-relaxed text-stone">
                Fill in the form, paste your post or link to it, and the editorial team will be in touch by email.
              </p>
              <p className="mt-4 text-[1rem] leading-relaxed text-stone">
                Prefer email? Send your draft and photos to{" "}
                <a className="font-semibold text-pine underline underline-offset-4" href={`mailto:${site.deskEmail}?subject=${encodeURIComponent("Blog submission")}`}>{site.deskEmail}</a>.
              </p>
            </div>
            <div className="lg:col-span-8">
              <SubmissionForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default WriteForUs;
