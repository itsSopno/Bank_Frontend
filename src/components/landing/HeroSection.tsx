"use client";

import Link from "next/link";
import { ArrowRight, Check, Nfc, ShieldCheck, Zap, Globe } from "lucide-react";

const ACCENT = "#FF5A1F";
const ACCENT_HOVER = "#E64A12"; // still 4.5:1+ with INK
const INK = "#101114"; // text on top of the orange (same in light and dark mode)
const CARD_DARK = "#14140f";

const stats = [
  { value: "2.4M+", label: "Active users\nacross the country" },
  { value: "10M+", label: "Transactions\nevery day" },
  { value: "99.99%", label: "Uptime" },
];

const perks = [
  { icon: ShieldCheck, text: "Bank-grade security" },
  { icon: Zap, text: "Instant transfers" },
  { icon: Globe, text: "Global payments" },
];

function Chip() {
  return (
    <div className="relative h-9 w-12 rounded-md border border-amber-700/30 bg-gradient-to-br from-amber-200 to-amber-400">
      <span className="absolute inset-x-0 top-1/2 h-px bg-amber-700/40" />
      <span className="absolute inset-y-0 left-1/2 w-px bg-amber-700/40" />
      <span className="absolute inset-y-2 left-3 right-3 rounded-sm border border-amber-700/30" />
    </div>
  );
}

export default function HeroSection() {
  return (
    <section
      className="hero relative overflow-hidden pt-24 transition-colors duration-300"
      style={{ background: "var(--land-bg-alt)", color: "var(--land-text)" }}
    >
      {/* One entrance on load (fade and short rise); skipped for people who prefer reduced motion */}
      <style>{`
        .hero { --ease: cubic-bezier(0.22, 1, 0.36, 1); }

        @keyframes hero-rise {
          from { opacity: 0; transform: translateY(12px) rotate(var(--r, 0deg)); }
          to { opacity: 1; transform: translateY(0) rotate(var(--r, 0deg)); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .hero-card, .hero-pill { opacity: 0; animation: hero-rise 480ms var(--ease) forwards; }
          .hero-card.c2 { animation-delay: 0ms; }
          .hero-card.c1 { animation-delay: 60ms; }
          .hero-pill { animation-delay: 120ms; }
        }

        .hero-cta {
          background: ${ACCENT};
          color: ${INK};
          transition: background-color 150ms var(--ease), transform 150ms var(--ease);
        }
        .hero-cta:hover { background: ${ACCENT_HOVER}; }
        .hero-cta:active { transform: scale(0.98); }
        .hero-arrow { transition: transform 150ms var(--ease); }
        .hero-cta:hover .hero-arrow { transform: translateX(4px); }

        .hero-cta2 {
          background: var(--land-surface);
          color: var(--land-text);
          border-color: var(--land-border);
          transition: border-color 150ms var(--ease), transform 150ms var(--ease);
        }
        .hero-cta2:hover { border-color: color-mix(in srgb, var(--land-text) 30%, transparent); }
        .hero-cta2:active { transform: scale(0.98); }
      `}</style>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-10 lg:px-8">
        {/* Left */}
        <div className="lg:pb-24">
          <h1 className="text-[40px] font-medium leading-[1.15] tracking-[-0.02em] [text-wrap:balance] sm:text-5xl lg:text-[56px] lg:tracking-[-0.03em]">
            Send money{" "}
            <span className="rounded-md px-2 [box-decoration-break:clone]" style={{ background: ACCENT, color: INK }}>
              in seconds
            </span>
            , at home and abroad
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-7" style={{ color: "var(--land-text-muted)" }}>
            <span className="font-medium" style={{ color: "var(--land-text)" }}>
              Prime Bank
            </span>{" "}
            gives you a debit card and a savings account, with transfers that arrive in seconds.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="hero-cta group inline-flex h-12 items-center gap-2 rounded-[10px] px-6 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: ACCENT }}
            >
              Get started free
              <ArrowRight className="hero-arrow h-4 w-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/login"
              className="hero-cta2 inline-flex h-12 items-center rounded-[10px] border px-6 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: ACCENT }}
            >
              Sign in
            </Link>
          </div>

          {/* perks */}
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm" style={{ color: "var(--land-text-muted)" }}>
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-4 w-4" strokeWidth={1.5} />
                {text}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: cards. Small screens keep one card at full size instead of scaling everything down */}
        <div className="relative z-10 mx-auto h-[432px] w-[304px] sm:w-[480px] lg:-mb-20 lg:h-[480px]">
          {/* beige card (back, hidden on small screens) */}
          <div
            className="hero-card c2 absolute left-[200px] top-[40px] hidden h-[328px] w-[240px] overflow-hidden rounded-2xl bg-[#EFEBD6] text-[#101114] shadow-[0_8px_24px_rgba(0,0,0,0.08)] sm:block"
            style={{ ["--r" as string]: "8deg", transform: "rotate(8deg)" }}
          >
            <div className="flex items-start justify-between p-5">
              <span className="text-xs font-medium">Prime Bank</span>
              <Nfc className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div className="px-5">
              <Chip />
            </div>
            <div
              className="absolute inset-x-0 bottom-0 flex h-[72px] items-center justify-between px-5 text-white"
              style={{ background: CARD_DARK }}
            >
              <span className="text-xs text-white/70">Savings</span>
              <span className="text-lg font-medium">PB</span>
            </div>
          </div>

          {/* orange card (front) */}
          <div
            className="hero-card c1 absolute left-[24px] top-0 h-[340px] w-[248px] overflow-hidden rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.1)] sm:left-[40px]"
            style={{ background: ACCENT, color: INK, ["--r" as string]: "-2deg", transform: "rotate(-2deg)" }}
          >
            <div className="flex items-start justify-between p-5">
              <span className="text-xs font-medium">Prime Bank</span>
              <span className="text-xs font-medium tabular-nums">•••• 4821</span>
            </div>
            <div className="flex items-center justify-end gap-2 px-5">
              <Chip />
              <Nfc className="h-4 w-4" strokeWidth={1.5} />
            </div>
            {/* plant line art */}
            <svg className="absolute left-5 top-24 h-44 w-36" viewBox="0 0 100 130" fill="none" aria-hidden>
              <path d="M50 128 C 52 90, 60 50, 78 8" stroke={INK} strokeWidth="1.5" />
              <g fill={INK}>
                <path d="M54 100 C 36 96 24 84 20 66 C 40 70 52 82 54 100Z" />
                <path d="M58 84 C 76 80 88 68 92 50 C 72 54 60 66 58 84Z" />
                <path d="M62 62 C 46 58 36 48 34 32 C 52 36 62 46 62 62Z" />
                <path d="M68 42 C 82 38 90 30 92 16 C 76 20 68 28 68 42Z" />
              </g>
            </svg>
            <div className="absolute inset-x-0 bottom-0 h-[84px] px-5 py-4 text-white" style={{ background: CARD_DARK }}>
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15 text-xs font-medium">R</span>
                <span className="text-sm font-medium">Rahim Uddin</span>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="text-xs text-white/70">Debit Card</span>
                <span className="text-lg font-medium leading-none">PB</span>
              </div>
            </div>
          </div>

          {/* transfer confirmation */}
          <div
            className="hero-pill absolute left-0 top-[352px] z-20 flex items-center gap-3 rounded-xl border px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
            style={{ background: "var(--land-card-bg)", borderColor: "var(--land-card-border)", color: "var(--land-text)" }}
            role="status"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#16a34a] text-white">
              <Check className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-medium tabular-nums">৳ 12,500 sent</p>
              <p className="text-xs" style={{ color: "var(--land-text-faint)" }}>
                Arrived in 2 seconds
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Dark stats bar */}
      <div className="relative mx-auto max-w-7xl px-6 pb-16 lg:px-8">
        <div
          className="grid grid-cols-1 gap-8 rounded-[20px] border border-white/10 px-8 py-10 text-white sm:grid-cols-3 sm:divide-x sm:divide-white/10 lg:py-12"
          style={{ background: CARD_DARK }}
        >
          {stats.map((s) => (
            <div key={s.value} className="flex items-center gap-4 sm:px-8">
              <span className="text-5xl font-medium tabular-nums tracking-[-0.02em]">{s.value}</span>
              <span className="whitespace-pre-line text-sm leading-5 text-white/70">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}