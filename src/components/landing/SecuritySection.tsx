"use client";

import { Lock, Server, Eye, Key, Award, RefreshCw, Check } from "lucide-react";

const ACCENT = "#FF5A1F";
const INK = "#101114"; // text on top of the orange
const CARD_DARK = "#14140f";

const securityFeatures = [
  { icon: Lock, title: "4-digit transaction PIN", desc: "Every fund transfer requires your personal PIN. It is bcrypt-hashed and never stored in plain text." },
  { icon: Key, title: "JWT authentication", desc: "JSON Web Tokens with a 7-day expiry, invalidated automatically on logout." },
  { icon: Eye, title: "Role-based access control", desc: "Customers can't access admin panels. Staff can't see other customers' private data." },
  { icon: Server, title: "Supabase PostgreSQL", desc: "A cloud database with row-level security and automatic backups." },
  { icon: RefreshCw, title: "Atomic transactions", desc: "Fund transfers use database transactions: they either complete fully or roll back. No partial states." },
  { icon: Award, title: "Approval workflows", desc: "Deposits and withdrawals go through staff or admin approval. No money moves without authorization." },
];

const badges = ["256-bit encryption", "2FA ready", "Role-based access", "Audit logs"];

export default function SecuritySection() {
  return (
    <section
      id="security"
      className="px-6 py-24 transition-colors duration-300 lg:px-8"
      style={{ background: "var(--land-bg-alt)" }}
    >
      {/* Dark panel: stays dark in both themes, like the stats bar and the dark feature card */}
      <div
        className="mx-auto max-w-7xl rounded-[20px] border border-white/[0.08] px-6 py-14 text-white sm:px-10 lg:px-14 lg:py-20"
        style={{ background: CARD_DARK }}
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-5 lg:gap-14">
          {/* Left: text */}
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-medium leading-[1.25] [text-wrap:balance] sm:text-4xl">
              How we protect{" "}
              <span className="rounded-md px-2 [box-decoration-break:clone]" style={{ background: ACCENT, color: INK }}>
                your money
              </span>
            </h2>

            <p className="mt-5 max-w-md text-base leading-6 text-white/65">
              Transfers need your PIN, access is split by role, and deposits and withdrawals need approval.
            </p>

            <ul className="mt-8 grid max-w-md grid-cols-2 gap-3">
              {badges.map((b) => (
                <li key={b} className="flex items-center gap-2 text-sm text-white/80">
                  <Check className="h-4 w-4 shrink-0 text-white/60" strokeWidth={1.5} aria-hidden />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: feature grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-3">
            {securityFeatures.map((f) => {
              const Icon = f.icon;
              return (
                <article key={f.title} className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-6">
                  <span
                    className="mb-5 grid h-10 w-10 place-items-center rounded-[10px]"
                    style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)" }}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  </span>
                  <h3 className="text-lg font-medium leading-snug">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{f.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}