import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LANGUAGES, choose, chosenLanguage } from "../../lib/language";

/* Language menu of the main TCoEFS website (components/site/language-menu.tsx).
   The blog is written in English; choosing another language translates the
   page in place with Google's website translator (a machine translation, said
   so in the menu). The choice is kept in Google's own `googtrans` cookie, set
   only when a reader picks a language. */

/**
 * Loads Google's translator once a language other than English has been
 * chosen. Google wraps translated words in its own elements, which React does
 * not expect, so DOM removals that would fail are made harmless first.
 */
export function Translator() {
  useEffect(() => {
    if (chosenLanguage() === "en" || document.getElementById("gt-script")) return;

    const proto = Node.prototype;
    if (!proto.__gtPatched) {
      proto.__gtPatched = true;
      const remove = proto.removeChild;
      proto.removeChild = function (child) {
        if (child.parentNode !== this) return child;
        return remove.call(this, child);
      };
      const insert = proto.insertBefore;
      proto.insertBefore = function (node, ref) {
        if (ref && ref.parentNode !== this) return node;
        return insert.call(this, node, ref);
      };
    }

    const holder = document.createElement("div");
    holder.id = "google_translate_element";
    holder.hidden = true;
    document.body.appendChild(holder);
    window.googleTranslateElementInit = () => {
      if (window.google) {
        new window.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
      }
    };
    const s = document.createElement("script");
    s.id = "gt-script";
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
  }, []);
  return null;
}

export function LanguageMenu({ tone = "dark" }) {
  const [open, setOpen] = useState(false);
  const [lang] = useState(chosenLanguage);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  // In the phone menu, the device's own picker.
  if (tone === "light") {
    return (
      <label className="notranslate flex items-center gap-3 font-semibold text-ink" translate="no">
        <Globe aria-hidden="true" className="size-4 text-leaf" />
        <span className="sr-only">Language</span>
        <select
          value={lang}
          onChange={(e) => choose(e.target.value)}
          className="h-11 rounded-full border border-line bg-surface px-4 text-[0.9375rem] text-ink"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} lang={l.code}>
              {l.label}
              {l.code !== "en" ? " (machine translation)" : ""}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div ref={box} className="notranslate relative" translate="no">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="language-list"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 font-semibold text-white/85 transition-colors hover:text-white"
      >
        <Globe aria-hidden="true" className="size-4" />
        <span lang={current.code}>{current.label}</span>
        <span className="sr-only">: change language</span>
        <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          id="language-list"
          className="absolute right-0 z-[70] mt-2 w-64 overflow-hidden rounded-[8px] bg-white text-[#14201a] shadow-[0_18px_40px_-16px_rgba(11,42,28,0.45)] ring-1 ring-black/[0.06]"
        >
          <ul className="py-2 text-[0.9375rem]">
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  lang={l.code}
                  dir={l.dir}
                  aria-current={l.code === lang ? "true" : undefined}
                  onClick={() => (l.code === lang ? setOpen(false) : choose(l.code))}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-start hover:bg-[#f3f6f4] ${l.code === lang ? "font-bold text-[#0d4a2d]" : ""}`}
                >
                  {l.label}
                  {l.code === lang && <Check aria-hidden="true" className="size-4" />}
                </button>
              </li>
            ))}
          </ul>
          <p className="border-t border-[#d9e0dc] bg-[#f3f6f4] px-4 py-3 text-[0.78rem] leading-snug text-[#4a5650]">
            Other languages are machine translations by Google Translate. The English text is the authoritative version.
          </p>
        </div>
      )}
    </div>
  );
}
