"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, Sun, Moon, LogOut } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleTheme } from "@/store/slices/uiSlice";
import { clearCredentials } from "@/store/slices/authSlice";
import { clearAccountState } from "@/store/slices/accountSlice";
import { useIsMounted } from "@/hooks/useIsMounted";

const ACCENT = "#FF5A1F";
const ACCENT_HOVER = "#E64A12"; // still 4.5:1+ with INK
const INK = "#101114"; // text on top of the orange

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Security", href: "#security" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

/** Monogram: flat orange tile with an "N" */
function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-9 w-9" aria-hidden>
      <rect width="32" height="32" rx="10" fill={ACCENT} />
      <path d="M10.5 22.5V9.5l11 13v-13" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ThemeToggle({ isDark, onToggle, className }: { isDark: boolean; onToggle: () => void; className: string }) {
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      onClick={onToggle}
      aria-label={label}
      title={label}
      className={`nav-icon-btn relative grid place-items-center rounded-[10px] ${className}`}
      style={{ color: "var(--land-text-muted)" }}
    >
      <Sun className={`nav-swap absolute h-4 w-4 ${isDark ? "scale-50 opacity-0" : "scale-100 opacity-100"}`} strokeWidth={1.5} />
      <Moon className={`nav-swap absolute h-4 w-4 ${isDark ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} strokeWidth={1.5} />
    </button>
  );
}

export default function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");

  const dispatch = useAppDispatch();
  const mounted = useIsMounted();
  const { theme } = useAppSelector((state) => state.ui);
  const { user } = useAppSelector((state) => state.auth);
  const isDark = mounted ? theme === "dark" : true;
  const currentUser = mounted ? user : null;

  const handleLogout = () => {
    dispatch(clearCredentials());
    dispatch(clearAccountState());
  };

  // shrink into a floating bar once you scroll
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      if (window.scrollY < 200) setActive("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // highlight the link of the section you're reading
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.getElementById(l.href.slice(1)))
      .filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Esc closes the mobile menu; so does growing the window past the breakpoint
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onResize = () => window.innerWidth >= 768 && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const barStyle =
    scrolled || menuOpen
      ? { background: "var(--land-nav-bg)", borderColor: "var(--land-border)" }
      : { background: "transparent", borderColor: "transparent" };

  return (
    <header className="nav fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <style>{`
        .nav { --ease: cubic-bezier(0.22, 1, 0.36, 1); }
        .nav :focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 2px; }

        .nav-bar { transition: background-color 200ms var(--ease), border-color 200ms var(--ease), box-shadow 200ms var(--ease); }

        .nav-link {
          color: var(--land-text-muted);
          transition: color 150ms var(--ease), background-color 150ms var(--ease);
        }
        .nav-link:hover { color: var(--land-text); background: color-mix(in srgb, var(--land-text) 6%, transparent); }
        .nav-link[aria-current] { color: var(--land-text); background: color-mix(in srgb, var(--land-text) 8%, transparent); }

        .nav-icon-btn { transition: background-color 150ms var(--ease), color 150ms var(--ease); }
        .nav-icon-btn:hover,
        .nav-icon-btn[aria-expanded="true"] { background: color-mix(in srgb, var(--land-text) 8%, transparent); color: var(--land-text); }
        .nav-swap { transition: opacity 150ms var(--ease), transform 150ms var(--ease); }

        .nav-cta {
          background: ${ACCENT};
          color: ${INK};
          transition: background-color 150ms var(--ease), transform 150ms var(--ease);
        }
        .nav-cta:hover { background: ${ACCENT_HOVER}; }
        .nav-cta:active { transform: scale(0.98); }

        @keyframes nav-menu-in {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .nav-menu { animation: nav-menu-in 180ms var(--ease); }
        }
      `}</style>

      <div
        className={`nav-bar mx-auto flex h-14 max-w-6xl items-center justify-between rounded-[20px] border pl-4 pr-2 sm:pl-5 ${scrolled || menuOpen ? "shadow-[0_8px_24px_rgba(0,0,0,0.06)] backdrop-blur-md" : ""
          }`}
        style={barStyle}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2" aria-label="NovaBank home">
          <Mark />
          <span className="text-lg font-semibold leading-none" style={{ color: "var(--land-text)" }}>
            NovaBank
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={active === link.href ? "location" : undefined}
              className="nav-link inline-flex h-9 items-center rounded-[10px] px-3 text-sm font-medium"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle isDark={isDark} onToggle={() => dispatch(toggleTheme())} className="h-9 w-9" />

          {currentUser ? (
            <>
              <button
                onClick={handleLogout}
                className="nav-link inline-flex h-9 items-center gap-2 rounded-[10px] px-3 text-sm font-medium"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
                Log out
              </button>
              <Link href="/dashboard" className="nav-cta inline-flex h-9 items-center rounded-[10px] px-4 text-sm font-medium">
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link inline-flex h-9 items-center rounded-[10px] px-3 text-sm font-medium">
                Sign in
              </Link>
              <Link href="/register" className="nav-cta inline-flex h-9 items-center rounded-[10px] px-4 text-sm font-medium">
                Open account
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle isDark={isDark} onToggle={() => dispatch(toggleTheme())} className="h-10 w-10" />
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="nav-icon-btn grid h-10 w-10 place-items-center rounded-[10px]"
            style={{ color: "var(--land-text)" }}
          >
            {menuOpen ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Menu className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="nav-menu mx-auto mt-2 max-w-6xl rounded-[20px] border p-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md md:hidden"
          style={{ background: "var(--land-nav-bg)", borderColor: "var(--land-border)" }}
        >
          <nav className="flex flex-col gap-0.5" aria-label="Mobile">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active === link.href ? "location" : undefined}
                className="nav-link flex h-12 items-center rounded-xl px-4 text-base font-medium"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-2 grid gap-2 border-t pt-2" style={{ borderColor: "var(--land-border)" }}>
            {currentUser ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="nav-cta flex h-12 items-center justify-center rounded-xl text-sm font-medium"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="nav-link flex h-12 items-center justify-center rounded-xl text-sm font-medium"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="nav-cta flex h-12 items-center justify-center rounded-xl text-sm font-medium"
                >
                  Open account
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="nav-link flex h-12 items-center justify-center rounded-xl text-sm font-medium"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}