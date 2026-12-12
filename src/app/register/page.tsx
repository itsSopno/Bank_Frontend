"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Mail, Lock, KeyRound, Phone, ArrowLeft, Sun, Moon } from "lucide-react";
import { useRegisterMutation } from "@/store/api/bankingApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";
import { setAccounts } from "@/store/slices/accountSlice";
import { toggleTheme } from "@/store/slices/uiSlice";
import { useIsMounted } from "@/hooks/useIsMounted";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]";

const motion = "duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]";

const quietControl = `border border-[var(--border-subtle)] text-sm text-[var(--text-muted)] transition-colors hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] ${motion} ${focusRing}`;

const inputClass = `h-11 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-10 pr-3 text-sm transition-colors focus:border-[#FF5A1F] ${motion} ${focusRing}`;

const labelClass = "mb-2 block text-sm text-[var(--text-muted)]";

const inputIcon =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]";

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const mounted = useIsMounted();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { theme } = useAppSelector((state) => state.ui);
  const currentTheme = mounted ? theme : "dark";
  const isDark = currentTheme === "dark";

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, router]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    transactionPin: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [register, { isLoading }] = useRegisterMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      const res = await register({
        ...form,
        role: "customer",
      }).unwrap();

      dispatch(setCredentials({ user: res.user, token: res.token }));
      if (res.account) {
        dispatch(setAccounts([res.account]));
      }
      router.push("/dashboard");
    } catch (err: any) {
      setErrorMsg(
        err?.data?.errors?.[0]?.message ||
        err?.data?.message ||
        "Registration failed."
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="flex items-center justify-between p-4 sm:p-6">
        <Link
          href="/"
          className={`flex h-10 items-center gap-2 rounded-[10px] bg-[var(--bg-surface)] px-3 ${quietControl}`}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} /> Back to home
        </Link>

        <button
          type="button"
          onClick={() => dispatch(toggleTheme())}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--bg-surface)] ${quietControl}`}
        >
          {isDark ? (
            <Sun className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-4">
        <div
          className={`w-full max-w-md space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 ${isDark ? "" : "shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            }`}
        >
          {/* Brand */}
          <div className="flex flex-col items-center text-center">
            <div aria-hidden="true" className="relative mb-3 h-12 w-12">
              <span className="absolute left-1.5 top-1.5 h-5 w-5 rounded-sm bg-[#FF5A1F]" />
              <span className="absolute bottom-1.5 right-1.5 h-5 w-5 rounded-sm bg-[var(--text-primary)]" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Create your Nova<span className="text-[#FF5A1F]">Bank</span> account
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              A savings account is created when you sign up
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className={`rounded-[10px] border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm ${isDark ? "text-red-400" : "text-red-700"
                }`}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className={labelClass}>
                Full name
              </label>
              <div className="relative">
                <User className={inputIcon} strokeWidth={1.5} />
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="John Doe"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>
              <div className="relative">
                <Mail className={inputIcon} strokeWidth={1.5} />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="john@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <div className="relative">
                  <Lock className={inputIcon} strokeWidth={1.5} />
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="6+ characters"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="transactionPin" className={labelClass}>
                  4-digit PIN
                </label>
                <div className="relative">
                  <KeyRound className={inputIcon} strokeWidth={1.5} />
                  <input
                    id="transactionPin"
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    pattern="\d{4}"
                    title="Enter exactly 4 digits"
                    required
                    value={form.transactionPin}
                    onChange={(e) => setForm({ ...form, transactionPin: e.target.value })}
                    placeholder="4 digits"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone (optional)
              </label>
              <div className="relative">
                <Phone className={inputIcon} strokeWidth={1.5} />
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+880 1XXX-XXXXXX"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`h-11 w-full cursor-pointer rounded-[10px] bg-[#FF5A1F] text-sm font-semibold text-[#1a0a04] transition-[background-color,transform] hover:bg-[#e54e17] active:scale-[0.98] disabled:cursor-default disabled:opacity-60 ${motion} ${focusRing}`}
            >
              {isLoading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="text-center text-sm text-[var(--text-muted)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className={`rounded-sm font-medium underline-offset-4 hover:underline ${isDark ? "text-[#FF5A1F]" : "text-[#C2410C]"
                } ${focusRing}`}
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}