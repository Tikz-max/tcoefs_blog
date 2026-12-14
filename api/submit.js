/* global process */
import nodemailer from "nodemailer";

// "Write for us" submissions, emailed to the Centre's inbox through its Gmail
// account. Set GMAIL_APP_PASSWORD (a Google app password for that account) in
// the Vercel project; GMAIL_USER defaults to the Centre's address. Until the
// password is set this returns 503 and the page falls back to other routes.

const TO = process.env.SUBMISSIONS_TO || process.env.GMAIL_USER || "info.tcoefs@gmail.com";
const USER = process.env.GMAIL_USER || "info.tcoefs@gmail.com";
const PASS = process.env.GMAIL_APP_PASSWORD;

const LIMITS = { name: 120, email: 200, affiliation: 200, role: 120, phone: 40, title: 200, category: 80, summary: 1200, body: 40000, draft_url: 500, photos_url: 500 };

const clean = (v, max) => {
  const s = String(v ?? "").replace(/\r/g, "").trim();
  return s ? s.slice(0, max) : "";
};
const oneLine = (s) => s.replace(/[\n\t]+/g, " ");
const isEmail = (s) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s);
const isHttps = (s) => !s || /^https:\/\/[^\s]+$/i.test(s);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// A light brake on repeated sends from one address, per warm instance.
const recent = new Map();
function tooMany(ip) {
  const now = Date.now();
  const list = (recent.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 5;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!PASS) return res.status(503).json({ error: "not_configured" });

  let b = req.body;
  if (typeof b === "string") {
    try {
      b = JSON.parse(b);
    } catch {
      return res.status(400).json({ error: "Bad request" });
    }
  }
  b = b || {};
  // Bots fill the hidden field; pretend all is well.
  if (b.website) return res.status(200).json({ ok: true });

  const f = Object.fromEntries(Object.entries(LIMITS).map(([k, max]) => [k, clean(b[k], max)]));
  for (const k of ["name", "email", "title", "category", "role", "affiliation", "phone"]) f[k] = oneLine(f[k]);
  f.email = f.email.toLowerCase();

  if (!f.name || !isEmail(f.email) || !f.title || !f.summary) return res.status(400).json({ error: "Please fill in your name, email, title and summary." });
  if (!f.body && !f.draft_url) return res.status(400).json({ error: "Please paste your post or add a link to it." });
  if (!isHttps(f.draft_url) || !isHttps(f.photos_url)) return res.status(400).json({ error: "Links must start with https://" });
  if (!b.original_work || !b.agrees_to_edit) return res.status(400).json({ error: "Please confirm the two statements at the end of the form." });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return res.status(429).json({ error: "Too many submissions. Please try again later." });

  const words = f.body ? f.body.split(/\s+/).filter(Boolean).length : 0;
  const rows = [
    ["Title", f.title],
    ["Theme", f.category],
    ["Name", f.name],
    ["Email", f.email],
    ["Organisation", f.affiliation],
    ["Role", f.role],
    ["Phone", f.phone],
    ["Draft link", f.draft_url],
    ["Photos link", f.photos_url],
    ["Length", words ? `${words.toLocaleString("en-GB")} words` : ""],
  ].filter(([, v]) => v);

  const text = [
    "A new post was sent through the Write for us page on the TCoEFS Blog.",
    "Reply to this email to answer the writer.",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Summary:",
    f.summary,
    "",
    f.body ? `The post:\n\n${f.body}` : "",
    "",
    "The writer confirmed the post is their own work and agreed to editing.",
  ].join("\n");

  const link = (v) => (/^https:\/\//.test(v) ? `<a href="${esc(v)}">${esc(v)}</a>` : esc(v));
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#14201a;max-width:680px">
<p style="margin:0 0 4px;color:#4c5a52">New post from the <strong>Write for us</strong> page. Reply to this email to answer the writer.</p>
<h2 style="margin:12px 0 16px;font-size:22px">${esc(f.title)}</h2>
<table style="border-collapse:collapse;font-size:14px">${rows
    .filter(([k]) => k !== "Title")
    .map(([k, v]) => `<tr><td style="padding:3px 16px 3px 0;color:#4c5a52;vertical-align:top">${esc(k)}</td><td style="padding:3px 0">${k === "Email" ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : link(v)}</td></tr>`)
    .join("")}</table>
<h3 style="margin:22px 0 6px;font-size:16px">Summary</h3>
<p style="margin:0;white-space:pre-line">${esc(f.summary)}</p>
${f.body ? `<h3 style="margin:22px 0 6px;font-size:16px">The post</h3><div style="white-space:pre-line;border-left:3px solid #c8f56a;padding-left:14px">${esc(f.body)}</div>` : ""}
<p style="margin:22px 0 0;font-size:13px;color:#6b7770">The writer confirmed the post is their own work and agreed to editing.</p>
</div>`;

  try {
    const mail = nodemailer.createTransport({ service: "gmail", auth: { user: USER, pass: PASS } });
    await mail.sendMail({
      from: `"TCoEFS Blog" <${USER}>`,
      to: TO,
      replyTo: `"${f.name.replace(/"/g, "")}" <${f.email}>`,
      subject: `Blog submission: ${f.title}`,
      text,
      html,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("submit: send failed", err?.code || err?.message);
    return res.status(502).json({ error: "send_failed" });
  }
}
