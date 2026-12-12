"use client";

import Link from "next/link";
import { Check } from "lucide-react";

const ACCENT = "#FF5A1F";
const ACCENT_HOVER = "#E64A12"; // still 4.5:1+ with INK
const INK = "#101114"; // text on top of the orange
const CARD_DARK = "#14140f";

const plans = [
  {
    name: "Personal", price: "Free", desc: "For individuals managing everyday finances.",
    features: ["1 savings account", "Fund transfers", "Transaction history", "Loan applications", "Mobile and web access"],
    cta: "Get started", href: "/register", highlight: false,
  },
  {
    name: "Premium", price: "৳299/mo", desc: "For people who need more accounts and more control.",
    features: ["3 accounts (any type)", "Priority transfers", "Advanced analytics", "Instant loan approval", "Dedicated support", "PDF reports and exports"],
    cta: "Start Premium", href: "/register", highlight: true,
  },
  {
    name: "Business", price: "৳999/mo", desc: "For businesses that need many accounts, staff roles and custom limits.",
    features: ["Unlimited accounts", "Bulk transfers", "Staff and admin roles", "Custom limits and controls", "API access", "Priority 24/7 support"],
    cta: "Contact sales", href: "/register", highlight: false,
  },
];

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="px-6 py-24 transition-colors duration-300 lg:px-8"
      style={{ background: "var(--land-bg-alt)" }}
    >
      <style>{`
        #pricing { --ease: cubic-bezier(0.22, 1, 0.36, 1); }
        #pricing .price-cta { transition: background-color 150ms var(--ease), border-color 150ms var(--ease), transform 150ms var(--ease); }
        #pricing .price-cta:active { transform: scale(0.98); }
        #pricing .price-cta.primary { background: ${ACCENT}; color: ${INK}; }
        #pricing .price-cta.primary:hover { background: ${ACCENT_HOVER}; }
        #pricing .price-cta.secondary { background: var(--land-surface); color: var(--land-text); border-color: var(--land-border); }
        #pricing .price-cta.secondary:hover { border-color: color-mix(in srgb, var(--land-text) 30%, transparent); }
      `}</style>

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-16 text-center">
          <h2
            className="mx-auto max-w-xl text-3xl font-medium leading-[1.25] [text-wrap:balance] sm:text-4xl"
            style={{ color: "var(--land-text)" }}
          >
            Choose{" "}
            <span className="rounded-md px-2 [box-decoration-break:clone]" style={{ background: ACCENT, color: INK }}>
              your plan
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base leading-6" style={{ color: "var(--land-text-muted)" }}>
            Start free, upgrade when you need more.
          </p>
        </div>

        {/* Cards */}
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-4 md:grid-cols-3">
          {plans.map((plan) => {
            const [amount, period] = plan.price.split("/");
            const dark = plan.highlight;

            return (
              <article
                key={plan.name}
                className="flex flex-col rounded-2xl border p-6"
                style={
                  dark
                    ? { background: CARD_DARK, borderColor: "rgba(255,255,255,0.08)", color: "#fff" }
                    : { background: "var(--land-card-bg)", borderColor: "var(--land-card-border)", color: "var(--land-text)" }
                }
              >
                <div className="flex h-6 items-center justify-between">
                  <p className="text-sm font-medium" style={{ color: dark ? "rgba(255,255,255,0.7)" : "var(--land-text-muted)" }}>
                    {plan.name}
                  </p>
                  {dark && (
                    <span
                      className="rounded-md px-2 py-0.5 text-xs font-medium"
                      style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.8)" }}
                    >
                      Most popular
                    </span>
                  )}
                </div>

                <p className="mt-3 flex items-baseline gap-1">
                  <span className="text-5xl font-medium tabular-nums tracking-[-0.02em]">{amount}</span>
                  {period && (
                    <span className="text-sm" style={{ color: dark ? "rgba(255,255,255,0.6)" : "var(--land-text-faint)" }}>
                      /{period}
                    </span>
                  )}
                </p>

                <p
                  className="mt-3 text-sm leading-relaxed"
                  style={{ color: dark ? "rgba(255,255,255,0.65)" : "var(--land-text-muted)" }}
                >
                  {plan.desc}
                </p>

                <ul className="my-6 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm">
                      <Check
                        className="h-4 w-4 shrink-0"
                        strokeWidth={1.5}
                        style={{ color: dark ? "rgba(255,255,255,0.6)" : "var(--land-text-muted)" }}
                        aria-hidden
                      />
                      <span style={{ color: dark ? "rgba(255,255,255,0.85)" : "var(--land-text)" }}>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={`price-cta ${dark ? "primary" : "secondary border"} flex h-12 items-center justify-center rounded-[10px] px-6 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
                  style={{ outlineColor: ACCENT }}
                >
                  {plan.cta}
                </Link>
              </article>
            );
          })}
        </div>

        <p className="mt-12 text-center text-sm" style={{ color: "var(--land-text-faint)" }}>
          Prices are in Bangladeshi taka. Cancel anytime from your dashboard.
        </p>
      </div>
    </section>
  );
}