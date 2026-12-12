"use client";

import Link from "next/link";
import { ArrowRight, Check, Nfc } from "lucide-react";

const ACCENT = "#FF5A1F";
const INK = "#101114"; // text on top of the orange
const INK_HOVER = "#2A2B31";

const perks = ["No credit card required", "Free forever plan", "Setup in 2 minutes"];

export default function CTASection() {
  return (
    <section
      id="about"
      className="px-6 py-24 transition-colors duration-300 lg:px-8"
      style={{ background: "var(--land-bg-alt)" }}
    >
      <style>{`
        #about { --ease: cubic-bezier(0.22, 1, 0.36, 1); }
        #about .cta-btn { transition: background-color 150ms var(--ease), transform 150ms var(--ease); }
        #about .cta-btn:active { transform: scale(0.98); }
        #about .cta-btn.primary { background: ${INK}; color: #fff; }
        #about .cta-btn.primary:hover { background: ${INK_HOVER}; }
        #about .cta-btn.secondary { border-color: rgba(16, 17, 20, 0.5); color: ${INK}; }
        #about .cta-btn.secondary:hover { background: rgba(16, 17, 20, 0.1); }
        #about .cta-arrow { transition: transform 150ms var(--ease); }
        #about .cta-btn:hover .cta-arrow { transform: translateX(4px); }
      `}</style>

      <div
        className="relative mx-auto max-w-6xl overflow-hidden rounded-[20px] px-8 py-14 sm:px-12 lg:px-16 lg:py-20"
        style={{ background: ACCENT, color: INK }}
      >
        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          {/* Left: copy */}
          <div>
            <h2 className="text-4xl font-medium leading-[1.25] [text-wrap:balance] sm:text-5xl sm:tracking-[-0.02em]">
              Open a{" "}
              <span className="rounded-md px-2 text-white [box-decoration-break:clone]" style={{ background: INK }}>
                free account
              </span>{" "}
              today
            </h2>

            <p className="mt-5 max-w-md text-base leading-6" style={{ color: "rgba(16,17,20,0.85)" }}>
              Join the 2.4M+ people who already use NovaBank for their daily banking.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="cta-btn primary inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101114]"
              >
                Open free account
                <ArrowRight className="cta-arrow h-4 w-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/login"
                className="cta-btn secondary inline-flex h-12 items-center justify-center rounded-[10px] border px-6 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101114]"
              >
                Sign in
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: card peeking out of the panel */}
          <div className="relative hidden h-[300px] lg:block" aria-hidden>
            <div
              className="absolute -bottom-24 left-1/2 z-10 w-[300px] -translate-x-1/2 rotate-[-8deg] overflow-hidden rounded-2xl text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
              style={{ background: INK }}
            >
              <div className="h-[208px] p-6">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-medium">NovaBank</span>
                  <Nfc className="h-4 w-4 text-white/80" strokeWidth={1.5} />
                </div>
                <div className="relative mt-6 h-9 w-12 rounded-md border border-amber-700/30 bg-gradient-to-br from-amber-200 to-amber-400">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-amber-700/40" />
                  <span className="absolute inset-y-0 left-1/2 w-px bg-amber-700/40" />
                  <span className="absolute inset-y-2 left-3 right-3 rounded-sm border border-amber-700/30" />
                </div>
                <p className="mt-8 text-lg tabular-nums tracking-[0.1em] text-white/90">•••• •••• •••• 4821</p>
              </div>
              <div className="flex items-center justify-between px-6 pb-6 text-xs text-white/70">
                <span>Rahim Uddin</span>
                <span className="text-base font-medium text-white">NB</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}