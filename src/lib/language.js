// Languages offered by the language menu, and the reader's choice. Shared
// with the main TCoEFS website (components/site/language-menu.tsx).

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ha", label: "Hausa" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "pt", label: "Português" },
  { code: "es", label: "Español" },
  { code: "zh-CN", label: "中文" },
];

/** The language the reader chose, from the googtrans cookie ("en" if none). */
export function chosenLanguage() {
  if (typeof document === "undefined") return "en";
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/;]+\/([^;]+)/);
  const code = m ? decodeURIComponent(m[1]) : "en";
  return LANGUAGES.some((l) => l.code === code) ? code : "en";
}

export function choose(code) {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = ["", host, `.${host}`, parts.length > 2 ? `.${parts.slice(-2).join(".")}` : ""];
  for (const d of new Set(domains)) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
  }
  if (code !== "en") document.cookie = `googtrans=/en/${code}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  window.location.reload();
}

