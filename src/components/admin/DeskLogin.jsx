import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { site } from "../../lib/site";

export const SET_PASSWORD_FLAG = "tcoefs-desk-set-password";

/**
 * Sign-in for the editorial desk: the Centre's shared email and password.
 * The first time, or after a forgotten password, a code is emailed to the
 * account instead and the desk then asks for a new password.
 */
const DeskLogin = () => {
  const { signInWithPassword, sendDeskCode, verifyOTP } = useAuth();
  const [mode, setMode] = useState("password"); // "password" | "code"
  const [email, setEmail] = useState(site.deskEmail);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const friendly = (msg = "") =>
    /invalid login credentials/i.test(msg)
      ? "That email and password do not match. Check them, or use “Email me a code” below."
      : /rate limit|too many/i.test(msg)
        ? "Too many attempts. Wait a few minutes and try again."
        : /signups not allowed|user not found/i.test(msg)
          ? "There is no desk account for that email."
          : msg || "Something went wrong. Please try again.";

  const signIn = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await signInWithPassword(email, password);
    setBusy(false);
    if (!r.success) setError(friendly(r.error));
  };

  const sendCode = async () => {
    setError("");
    setNote("");
    if (!email.trim()) return setError("Enter the desk email first.");
    setBusy(true);
    const r = await sendDeskCode(email);
    setBusy(false);
    if (!r.success) return setError(friendly(r.error));
    setMode("code");
    setNote(`We sent an email to ${email.trim().toLowerCase()}. Enter the code from it, or open the link in it. It may take a minute; check the spam folder too.`);
  };

  const verify = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await verifyOTP(email.trim().toLowerCase(), code);
    setBusy(false);
    if (!r.success) return setError(friendly(r.error) || "That code did not work. Ask for a new one.");
    try {
      sessionStorage.setItem(SET_PASSWORD_FLAG, "1");
    } catch {
      /* the desk will still work; the password can be set from the menu */
    }
  };

  return (
    <div className="theme-light flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink">
      <div className="w-full max-w-[420px]">
        <div className="panel overflow-hidden">
          <div className="px-7 pb-7 pt-8">
            <img src="/tcoefs-logo-208.webp" alt="" className="h-11 w-auto" />
            <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.14em] text-ink-3">Editorial desk</p>
            <h1 className="mt-1 font-serif text-[28px] font-semibold leading-tight tracking-tight">
              {mode === "password" ? "Sign in" : "Enter the code"}
            </h1>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
              {mode === "password" ? "Use the Centre's desk email and password." : note}
            </p>

            {error && (
              <p role="alert" className="mt-5 rounded-md bg-danger-soft px-3.5 py-2.5 text-[13.5px] text-danger">
                {error}
              </p>
            )}

            {mode === "password" ? (
              <form onSubmit={signIn} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="desk-email" className="field-label">Email</label>
                  <input id="desk-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} className="field !h-11" />
                </div>
                <div>
                  <label htmlFor="desk-password" className="field-label">Password</label>
                  <div className="relative">
                    <input
                      id="desk-password"
                      type={show ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={busy}
                      className="field !h-11 pr-11"
                    />
                    <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-ink-3 hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
                      {show ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={busy || !email || !password} className="btn btn-primary !h-11 w-full">
                  {busy ? <Loader2 size={17} className="animate-spin" /> : <LockKeyhole size={17} />} Sign in
                </button>
                <div className="border-t border-line pt-4 text-center">
                  <p className="text-[13.5px] text-ink-2">First time here, or forgot the password?</p>
                  <button type="button" onClick={sendCode} disabled={busy} className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline disabled:opacity-50">
                    <Mail size={15} /> Email me a code
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={verify} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="desk-code" className="field-label">Code from the email</label>
                  <input id="desk-code" inputMode="numeric" autoComplete="one-time-code" required autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000" maxLength={8} disabled={busy} className="field !h-14 text-center font-serif !text-[26px] tracking-[0.3em]" />
                </div>
                <button type="submit" disabled={busy || code.length < 6} className="btn btn-primary !h-11 w-full">
                  {busy && <Loader2 size={17} className="animate-spin" />} Continue
                </button>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => { setMode("password"); setCode(""); setError(""); }} className="inline-flex min-h-10 items-center gap-1 text-[13.5px] font-semibold text-ink-2 hover:text-ink">
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button type="button" onClick={sendCode} disabled={busy} className="min-h-10 text-[13.5px] font-semibold text-brand hover:underline disabled:opacity-50">
                    Send a new code
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
        <p className="mt-5 text-center text-[13.5px]">
          <Link to="/" className="font-semibold text-ink-2 hover:text-ink">Back to the blog</Link>
        </p>
      </div>
    </div>
  );
};

export default DeskLogin;
