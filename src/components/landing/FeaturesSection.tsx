"use client";

import type { ComponentType } from "react";
import {
  ArrowLeftRight, Landmark, BarChart3, Bell,
  CreditCard, ShieldCheck, Zap, Users, Fingerprint, Check,
} from "lucide-react";

const ACCENT = "#FF5A1F";
const INK = "#101114"; // text on top of the orange
const CARD_DARK = "#14140f";
const SOFT = "color-mix(in srgb, var(--land-text) 6%, transparent)";

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>;

type Feature = {
  icon: IconType;
  title: string;
  desc: string;
  span: string; // desktop width, written out in full so Tailwind can see it
  variant?: "dark" | "light";
  art?: "apps" | "bars" | "alerts" | "fingerprint";
};

// Order here is the order on screen: 8+4 / 4+8 / 8+4 / 6+6
const features: Feature[] = [
  { icon: ArrowLeftRight, title: "Instant fund transfer", desc: "Transfer money between accounts in real time, with PIN-secured atomic transactions.", span: "lg:col-span-8", variant: "dark", art: "apps" },
  { icon: Landmark, title: "Loan management", desc: "Apply for personal, home, business or education loans. EMI is calculated automatically, with transparent interest rates.", span: "lg:col-span-4" },
  { icon: BarChart3, title: "Real-time analytics", desc: "Track spending, income versus expenses and financial health on visual dashboards.", span: "lg:col-span-4", art: "bars" },
  { icon: Bell, title: "Notifications", desc: "Get an alert for every transaction, loan update and account activity.", span: "lg:col-span-8", art: "alerts" },
  { icon: ShieldCheck, title: "Role-based security", desc: "Admin, Staff and Customer roles with granular permissions.", span: "lg:col-span-8", art: "fingerprint" },
  { icon: CreditCard, title: "Multi-account support", desc: "Open savings, current and business accounts, each with its own limits and controls.", span: "lg:col-span-4" },
  { icon: Zap, title: "Deposit and withdrawal", desc: "Request deposits and withdrawals through an approval workflow. Staff review, admin approves.", span: "lg:col-span-6" },
  { icon: Users, title: "Customer management", desc: "A full customer directory with account history, loan records, transaction logs and status control.", span: "lg:col-span-6" },
];

/* ---------- little illustrations (pure CSS, no images) ---------- */

type Tile = { icon: IconType; accent?: boolean } | null;

function AppsArt() {
  const tiles: Tile[] = [
    null, { icon: Check }, null, { icon: Landmark },
    { icon: CreditCard, accent: true }, { icon: Zap }, null, null,
    null, null, null, null,
  ];
  return (
    <div className="grid w-[220px] shrink-0 grid-cols-4 gap-2 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]" aria-hidden>
      {tiles.map((t, i) => (
        <div
          key={i}
          className="grid aspect-square place-items-center rounded-[10px]"
          style={{ background: t ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)" }}
        >
          {t && (
            <span
              className="grid h-8 w-8 place-items-center rounded-full"
              style={t.accent ? { background: ACCENT, color: INK } : { background: "rgba(255,255,255,0.14)", color: "rgba(255,255,255,0.8)" }}
            >
              <t.icon className="h-4 w-4" strokeWidth={1.5} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function BarsArt() {
  return (
    <div className="mt-6 flex h-20 items-end gap-2" aria-hidden>
      {[35, 55, 40, 75, 60, 95, 70].map((h, i) => (
        <span
          key={i}
          className="w-full rounded-t-md"
          style={{ height: `${h}%`, background: i === 5 ? ACCENT : "var(--land-border)" }}
        />
      ))}
    </div>
  );
}

function AlertsArt() {
  const rows = [
    { t: "৳ 12,500 sent to Karim", s: "Just now", fresh: true },
    { t: "Loan EMI due in 3 days", s: "10 min ago", fresh: false },
  ];
  return (
    <div className="flex w-full max-w-[260px] shrink-0 flex-col gap-2" aria-hidden>
      {rows.map((r) => (
        <div
          key={r.t}
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{ background: "var(--land-surface)", borderColor: "var(--land-border)" }}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: r.fresh ? ACCENT : "var(--land-text-faint)" }} />
          <div className="leading-tight">
            <p className="text-xs font-medium tabular-nums" style={{ color: "var(--land-text)" }}>{r.t}</p>
            <p className="text-xs" style={{ color: "var(--land-text-faint)" }}>{r.s}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function FingerprintArt() {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-xl border p-6 text-center"
      style={{ background: "var(--land-surface)", borderColor: "var(--land-border)" }}
      aria-hidden
    >
      <span className="grid h-14 w-14 place-items-center rounded-[10px]" style={{ background: SOFT, color: "var(--land-text)" }}>
        <Fingerprint className="h-6 w-6" strokeWidth={1.5} />
      </span>
      <p className="mt-3 max-w-[112px] text-xs font-medium leading-snug" style={{ color: "var(--land-text)" }}>
        Fingerprint authentication
      </p>
    </div>
  );
}

const arts = { apps: AppsArt, bars: BarsArt, alerts: AlertsArt, fingerprint: FingerprintArt };

/* ---------- section ---------- */

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="px-6 py-24 transition-colors duration-300 lg:px-8"
      style={{ background: "var(--land-bg-alt)" }}
    >
      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h2
            className="mx-auto max-w-2xl text-3xl font-medium leading-[1.25] [text-wrap:balance] sm:text-4xl"
            style={{ color: "var(--land-text)" }}
          >
            Banking for{" "}
            <span className="rounded-md px-2 [box-decoration-break:clone]" style={{ background: ACCENT, color: INK }}>
              customers, staff and admins
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base leading-6" style={{ color: "var(--land-text-muted)" }}>
            Transfers, loans, accounts and approvals in one place.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {features.map((f) => {
            const Icon = f.icon;
            const dark = f.variant === "dark";
            const Art = f.art ? arts[f.art] : null;
            const side = f.art === "apps" || f.art === "alerts" || f.art === "fingerprint";
            const wide = f.span !== "lg:col-span-4";

            return (
              <article
                key={f.title}
                className={`relative overflow-hidden rounded-2xl border p-6 ${f.span} ${wide ? "sm:col-span-2" : ""}`}
                style={
                  dark
                    ? { background: CARD_DARK, borderColor: "rgba(255,255,255,0.08)", color: "#fff" }
                    : { background: "var(--land-card-bg)", borderColor: "var(--land-card-border)", color: "var(--land-text)" }
                }
              >
                <div className={`flex h-full gap-8 ${side ? "flex-col md:flex-row md:items-center md:justify-between" : "flex-col"}`}>
                  <div className={side ? "md:max-w-[17rem]" : ""}>
                    <span
                      className="mb-5 grid h-10 w-10 place-items-center rounded-[10px]"
                      style={
                        dark
                          ? { background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)" }
                          : { background: SOFT, color: "var(--land-text-muted)" }
                      }
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    </span>
                    <h3 className="text-lg font-medium leading-snug">{f.title}</h3>
                    <p
                      className="mt-2 text-sm leading-relaxed"
                      style={{ color: dark ? "rgba(255,255,255,0.65)" : "var(--land-text-muted)" }}
                    >
                      {f.desc}
                    </p>
                  </div>

                  {Art && <Art />}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}