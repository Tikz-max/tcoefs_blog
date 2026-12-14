import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { SET_PASSWORD_FLAG } from "./DeskLogin";

const MIN = 10;

/** Choose or change the desk password. Opens by itself after a code sign-in. */
const ChangePassword = ({ open, onClose }) => {
  const { updatePassword } = useAuth();
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) {
      setPw("");
      setAgain("");
      setError("");
      setDone(false);
    }
  }, [open]);

  if (!open) return null;

  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (pw.length < MIN) return setError(`Use at least ${MIN} characters. A short sentence works well.`);
    if (pw !== again) return setError("The two passwords are different.");
    setBusy(true);
    const r = await updatePassword(pw);
    setBusy(false);
    if (!r.success) {
      return setError(/same|different from the old/i.test(r.error || "") ? "That is the current password. Choose a new one." : r.error || "The password could not be saved.");
    }
    try {
      sessionStorage.removeItem(SET_PASSWORD_FLAG);
    } catch {
      /* ignore */
    }
    setDone(true);
  };

  const close = () => {
    try {
      sessionStorage.removeItem(SET_PASSWORD_FLAG);
    } catch {
      /* ignore */
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="pw-title" onClick={() => !busy && close()}>
      <div className="animate-fade-in w-full max-w-md rounded-xl bg-surface p-6 shadow-pop" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <>
            <h2 id="pw-title" className="font-serif text-2xl font-semibold">Password saved</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
              Editors now sign in with the desk email and this password. Share it only with the editorial team, and change it here when someone leaves.
            </p>
            <div className="mt-6 flex justify-end">
              <button onClick={close} className="btn btn-primary">Done</button>
            </div>
          </>
        ) : (
          <form onSubmit={save}>
            <h2 id="pw-title" className="font-serif text-2xl font-semibold">Set the desk password</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
              The whole editorial team signs in with the Centre&apos;s email and this password. Use at least {MIN} characters.
            </p>
            {error && (
              <p role="alert" className="mt-4 rounded-md bg-danger-soft px-3.5 py-2.5 text-[13.5px] text-danger">{error}</p>
            )}
            <label htmlFor="pw-new" className="field-label mt-5 block">New password</label>
            <div className="relative">
              <input id="pw-new" type={show ? "text" : "password"} autoComplete="new-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} disabled={busy} className="field !h-11 pr-11" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-ink-3 hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <label htmlFor="pw-again" className="field-label mt-4 block">Type it again</label>
            <input id="pw-again" type={show ? "text" : "password"} autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} disabled={busy} className="field !h-11" />
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={close} disabled={busy} className="btn btn-secondary">Not now</button>
              <button type="submit" disabled={busy || !pw || !again} className="btn btn-primary">
                {busy && <Loader2 size={15} className="animate-spin" />} Save password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ChangePassword;
