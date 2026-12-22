import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";
import { CATEGORIES } from "../../lib/content";
import { navItems, site, socials, utilityLinks } from "../../lib/site";
import { LanguageMenu } from "./LanguageMenu";
import { useAuth } from "../../context/AuthContext";
import { useAdmin } from "../../context/AdminContext";
import AuthModal from "../auth/AuthModal";
import SearchPalette from "./SearchPalette";

/* Header of the main TCoEFS website (components/navbar.tsx), rebuilt for the
   blog: the same deep-green top bar (University of Jos, Food security data,
   Blog, Contact, language, "Partner with us"), then the white bar with the
   brand, sections and search. Main site sections link to
   www.tcoefs-unijos.org; "Blog" is this site and is marked as current. */

const utilityCls =
  "inline-flex items-center gap-1 text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline";

/** The slim deep-green bar above the header, as on the main site. It scrolls away. */
const UtilityBar = () => (
  <div className="no-print hidden bg-forest text-[0.8125rem] md:block">
    <div className="shell flex h-10 items-center justify-end gap-6">
      {utilityLinks.map((l) =>
        l.to ? (
          <Link key={l.label} to={l.to} aria-current={l.current ? "page" : undefined} className={`${utilityCls} font-semibold !text-white`}>
            {l.label}
          </Link>
        ) : (
          <a
            key={l.label}
            href={l.href}
            className={utilityCls}
            {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {l.label}
            {l.external && <ArrowUpRight aria-hidden="true" className="size-3" />}
          </a>
        ),
      )}
      <span aria-hidden="true" className="h-4 w-px bg-white/25" />
      <LanguageMenu />
      <a
        href={site.partner}
        className="inline-flex h-7 items-center rounded-full bg-[#0a6b3e] px-3.5 font-semibold text-white transition-colors hover:bg-[#0c7d48]"
      >
        Partner with us
      </a>
    </div>
  </div>
);

const ringBtn =
  "grid size-11 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-colors duration-150 hover:bg-mist";

export const Brand = () => (
  <a
    href={site.home}
    aria-label="TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos: home"
    className="flex min-w-0 shrink-0 items-center gap-3 sm:gap-3.5"
  >
    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white p-1 shadow-[0_0_0_1px_rgb(12_31_22_/_0.1)] sm:size-12">
      <img src="/tcoefs-logo-208.webp" alt="" width="104" height="90" className="h-auto w-full" />
    </span>
    <span aria-hidden="true" className="hidden h-10 w-px bg-ink/15 sm:block" />
    <span translate="no" className="notranslate flex min-w-0 flex-col">
      <span className="max-w-[10rem] text-[0.8125rem] font-semibold leading-[1.22] tracking-[-0.005em] text-ink sm:max-w-none sm:text-[0.9375rem]">
        TETFund Centre of Excellence<br className="hidden sm:inline" /> in Food Security (TCoEFS)
      </span>
      <span className="mt-1 hidden text-[0.75rem] leading-none text-stone sm:block">University of Jos</span>
    </span>
  </a>
);

const AccountMenu = ({ onSignIn }) => {
  const { user, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!user) {
    return (
      <button onClick={onSignIn} className={ringBtn} aria-label="Sign in" title="Sign in">
        <User className="size-[1.125rem]" />
      </button>
    );
  }

  const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "Account";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="grid size-11 place-items-center rounded-full"
        aria-label="Account menu"
        aria-expanded={open}
      >
        <span className="grid size-10 place-items-center rounded-full bg-forest text-[0.875rem] font-bold text-lime">
          {name.charAt(0).toUpperCase()}
        </span>
      </button>
      {open && (
        <div className="animate-panel absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-[20px] border border-line bg-surface shadow-[var(--shadow-pop)]">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-[0.9rem] font-semibold text-ink">{name}</p>
            <p className="truncate text-[0.8rem] text-stone">{user.email}</p>
          </div>
          {isAdmin && (
            <Link to="/admin" className="flex min-h-11 items-center gap-2.5 px-4 text-[0.9rem] text-ink hover:bg-mist">
              <LayoutDashboard size={16} className="text-stone" />
              Editorial desk
            </Link>
          )}
          <button
            onClick={async () => {
              await signOut();
              setOpen(false);
            }}
            className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-[0.9rem] text-ink hover:bg-mist"
          >
            <LogOut size={16} className="text-stone" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
};

/** Child link inside a menu: main-site pages are absolute; the blog is in-app. */
const ChildLink = ({ child, className, children, onClick }) =>
  child.to ? (
    <Link to={child.to} onClick={onClick} aria-current={child.current ? "page" : undefined} className={className}>
      {children}
    </Link>
  ) : (
    <a href={child.href} className={className}>
      {children}
    </a>
  );

/**
 * Desktop, as on the main site: the section names sit on the bar. A name with
 * a menu opens a compact, frosted panel attached to the bar after a brief
 * intent delay: a narrow column names the section, its pages sit in two or
 * three columns and a small photograph features one story. The
 * open or current section ("Blog") is marked by a bar along the header's
 * bottom edge.
 */
const DesktopNav = () => {
  const [open, setOpenState] = useState(null);
  // The last section opened stays in the panel while it closes.
  const [shown, setShown] = useState(null);
  const setOpen = useCallback((label) => {
    if (label) setShown(label);
    setOpenState(label);
  }, []);
  const openTimer = useRef(null);
  const closeTimer = useRef(null);
  const rootRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(null), [pathname, setOpen]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, setOpen]);

  useEffect(
    () => () => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
    },
    [],
  );

  const clear = () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
  };
  const intend = (label) => {
    clear();
    if (!label) return setOpen(null);
    if (open) return setOpen(label);
    openTimer.current = setTimeout(() => setOpen(label), 150);
  };
  const leave = () => {
    clear();
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  };

  const panel = navItems.find((i) => i.label === shown && i.children);
  const word =
    "relative flex h-full items-center gap-1.5 whitespace-nowrap px-2.5 text-[0.9375rem] font-medium transition-colors duration-150 2xl:px-3.5 " +
    "after:pointer-events-none after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:origin-bottom after:scale-y-0 after:bg-pine after:transition-transform after:duration-200 2xl:after:inset-x-3.5 " +
    "hover:text-ink focus-visible:text-ink";

  return (
    <div
      ref={rootRef}
      className="hidden h-full xl:flex"
      onMouseLeave={leave}
      onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
    >
      <nav aria-label="Primary" className="flex h-full items-stretch">
        {navItems.map((item) => {
          const on = open === item.label;
          const cls = `${word} ${on ? "text-ink after:scale-y-100" : "text-ink-2"}`;
          if (!item.children) {
            return (
              <a key={item.label} href={item.href} className={cls} onMouseEnter={() => intend(null)}>
                {item.label}
              </a>
            );
          }
          return (
            <button
              key={item.label}
              type="button"
              aria-expanded={on}
              aria-controls="nav-panel"
              onMouseEnter={() => intend(item.label)}
              onClick={() => (on ? setOpen(null) : (clear(), setOpen(item.label)))}
              className={cls}
            >
              {item.label}
              <ChevronDown aria-hidden="true" className={`size-3.5 opacity-55 transition-transform duration-200 ${on ? "rotate-180" : ""}`} />
            </button>
          );
        })}
        <Link
          to="/"
          onMouseEnter={() => intend(null)}
          aria-current={pathname === "/" ? "page" : undefined}
          className={`${word} text-ink ${open ? "" : "after:scale-y-100"}`}
        >
          Blog
        </Link>
      </nav>

      {/* The page behind an open panel is only lightly shaded, so it stays in view. */}
      <div
        aria-hidden="true"
        className={`nav-scrim pointer-events-none absolute inset-x-0 top-full -z-10 h-[100dvh] transition-opacity duration-300 motion-reduce:transition-none ${open ? "opacity-100" : "opacity-0"}`}
      />

      <div
        id="nav-panel"
        inert={!open}
        onMouseEnter={() => open && clear()}
        className={`nav-panel nav-glass absolute inset-x-0 top-full border-b border-line text-ink shadow-[0_20px_40px_-30px_rgb(12_31_22_/_0.4)] ${open ? "is-open" : ""}`}
      >
        {panel && (
          <div key={panel.label} className="nav-panel-inner shell grid grid-cols-12 gap-x-8 py-6">
            <div className="col-span-2 border-r border-line pr-6">
              <p className="font-sans text-[1.125rem] font-semibold leading-tight text-ink">{panel.label}</p>
              <a
                href={panel.href}
                className="group/ov mt-2.5 inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-pine hover:text-ink"
              >
                Overview
                <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover/ov:translate-x-0.5 motion-reduce:transition-none" />
              </a>
            </div>

            <ul
              className={`-mx-3 grid content-start gap-x-2 gap-y-0.5 ${panel.feature ? "col-span-7" : "col-span-10"} ${
                panel.children.length <= 4 ? (panel.feature ? "grid-cols-2" : "grid-cols-4") : "grid-cols-3"
              }`}
            >
              {panel.children.map((child) => (
                <li key={child.label} className="min-w-0">
                  <ChildLink
                    child={child}
                    onClick={() => setOpen(null)}
                    className="group block rounded-[6px] px-3 py-2.5 transition-colors duration-150 hover:bg-ink/[0.05] focus-visible:bg-ink/[0.05]"
                  >
                    <span
                      className={`flex items-center gap-1.5 text-[0.9375rem] font-semibold leading-snug transition-colors duration-150 ${
                        child.current ? "text-pine" : "text-ink group-hover:text-pine"
                      }`}
                    >
                      {child.label}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 shrink-0 -translate-x-1 text-pine opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      />
                    </span>
                    {child.description && <span className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-snug text-stone">{child.description}</span>}
                  </ChildLink>
                </li>
              ))}
            </ul>

            {panel.feature && (
              <a href={panel.feature.href} className="group col-span-3 flex items-start gap-3.5 self-start border-l border-line pl-8">
                <span className="relative block aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[4px] bg-mist">
                  <img
                    src={panel.feature.image}
                    alt={panel.feature.alt}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.75rem] font-semibold text-stone">Featured</span>
                  <span className="mt-1 block font-sans text-[0.9375rem] font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-pine">
                    {panel.feature.title}
                  </span>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-pine">
                    Read more
                    <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </span>
                </span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/** Full-screen menu below xl: the main site's sections, then the blog's topics. */
const MobileMenu = ({ open, onClose, onSearch, onSignIn }) => {
  const [expanded, setExpanded] = useState(null);
  const { user, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);

  if (!open) return null;

  const row = "flex min-h-14 w-full items-center justify-between text-left font-sans text-[1.25rem] font-medium text-ink";

  return (
    <div
      className="animate-fade fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-paper xl:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line px-[var(--gutter)]">
        <p className="font-sans text-[1.0625rem] font-semibold text-ink">TCoEFS</p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close menu" className={ringBtn}>
          <X className="size-5" />
        </button>
      </div>

      <nav aria-label="Primary" className="flex-1 px-[var(--gutter)] py-2">
        <ul className="divide-y divide-line">
          <li>
            <a href={site.home} className={row}>Home</a>
          </li>
          {navItems.map((item) => (
            <li key={item.label}>
              {item.children ? (
                <>
                  <button
                    type="button"
                    aria-expanded={expanded === item.label}
                    onClick={() => setExpanded((v) => (v === item.label ? null : item.label))}
                    className={row}
                  >
                    {item.label}
                    <Plus className={`size-5 transition-transform ${expanded === item.label ? "rotate-45" : ""}`} />
                  </button>
                  {expanded === item.label && (
                    <ul className="pb-4">
                      {item.children.map((child) => (
                        <li key={child.label}>
                          <ChildLink
                            child={child}
                            onClick={onClose}
                            className={`flex min-h-11 items-center text-[1rem] ${child.current ? "font-semibold text-pine" : "text-stone"}`}
                          >
                            {child.label}
                          </ChildLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <a href={item.href} className={row}>{item.label}</a>
              )}
            </li>
          ))}
          <li>
            <Link to="/" onClick={onClose} aria-current="page" className={`${row} !text-pine`}>
              Blog
              <span className="rounded-full bg-lime px-2.5 py-0.5 font-sans text-[0.75rem] font-semibold text-ink">You are here</span>
            </Link>
            <ul className="flex flex-wrap gap-2 pb-5">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/?topic=${c.slug}`}
                    onClick={onClose}
                    className="inline-flex min-h-11 items-center rounded-full bg-mist px-4 text-[0.95rem] font-medium text-ink"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/write-for-us"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-forest px-4 text-[0.95rem] font-semibold text-white"
                >
                  Write for us
                </Link>
              </li>
            </ul>
          </li>
        </ul>

        <div className="mt-4 grid gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onSearch();
            }}
            className="flex h-12 items-center gap-2.5 rounded-full border border-ink/15 px-5 text-[1rem] text-stone"
          >
            <Search className="size-[1.125rem]" /> Search stories
          </button>
          <a href={site.contact} className="flex h-12 items-center justify-center rounded-full bg-forest text-[1rem] font-semibold text-white">
            Contact the Centre
          </a>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
            <LanguageMenu tone="light" />
            <a href={site.data} className="inline-flex min-h-11 items-center font-semibold text-pine">Food security data</a>
            <a href={site.university} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-pine">
              University of Jos <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          </div>
          {user ? (
            <div className="flex flex-wrap gap-3">
              {isAdmin && (
                <Link to="/admin" onClick={onClose} className="btn btn-secondary btn-lg flex-1">
                  <LayoutDashboard size={16} /> Editorial desk
                </Link>
              )}
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  onClose();
                }}
                className="btn btn-secondary btn-lg flex-1"
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignIn();
              }}
              className="btn btn-secondary btn-lg"
            >
              <User size={16} /> Sign in to comment
            </button>
          )}
        </div>
      </nav>

      <div className="mt-6 shrink-0 border-t border-line bg-mist px-[var(--gutter)] py-6 text-[0.9375rem] text-stone">
        <a href={`mailto:${site.email}`} className="block font-medium text-ink">{site.email}</a>
        <a href={site.phoneHref} className="mt-1 block">{site.phone}</a>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center underline-offset-4 hover:underline">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const SiteHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const { pathname, search } = useLocation();

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const openSearch = useCallback(() => setPaletteOpen(true), []);
  const openSignIn = useCallback(() => setAuthOpen(true), []);

  useEffect(() => setMenuOpen(false), [pathname, search]);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <UtilityBar />

      <header className="no-print sticky top-0 z-50 text-ink">
        {/* The bar is its own layer, so the page can show through it softly once scrolled. */}
        <div
          aria-hidden="true"
          className={`glass-bar absolute inset-0 border-b border-line transition-[box-shadow] duration-200 ${scrolled ? "is-scrolled shadow-[0_8px_24px_-16px_rgb(12_31_22_/_0.3)]" : ""}`}
        />
        <div className="relative">
          <div className="shell flex h-[4.75rem] items-stretch justify-between gap-4 2xl:gap-6">
            <Brand />
            <DesktopNav />
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className={ringBtn}
                aria-label="Search stories"
                title="Search stories (Ctrl K)"
              >
                <Search className="size-[1.125rem]" />
              </button>
              <div className="hidden sm:block">
                <AccountMenu onSignIn={openSignIn} />
              </div>
              <a
                href={site.partner}
                className="hidden h-11 items-center whitespace-nowrap rounded-full bg-forest px-5 text-[0.9375rem] font-semibold text-white transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0c1f16] active:translate-y-px sm:inline-flex md:hidden"
              >
                Partner with us
              </a>
              <button type="button" onClick={() => setMenuOpen(true)} className={`${ringBtn} xl:hidden`} aria-label="Open menu" aria-expanded={menuOpen}>
                <Menu className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        onSearch={openSearch}
        onSignIn={openSignIn}
      />
      <SearchPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
};

export default SiteHeader;
