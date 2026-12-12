"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useGetMeQuery } from "@/store/api/bankingApi";
import { clearCredentials } from "@/store/slices/authSlice";
import { clearAccountState, setAccounts } from "@/store/slices/accountSlice";
import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated, isHydrated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: meData, isError, error } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });

  useEffect(() => {
    if (isError && (error as any)?.status === 401) {
      dispatch(clearCredentials());
      dispatch(clearAccountState());
      router.replace("/login");
    }
  }, [isError, error, dispatch, router]);

  useEffect(() => {
    if (meData?.accounts) {
      dispatch(setAccounts(meData.accounts));
    }
  }, [meData, dispatch]);

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  if (!mounted || !isHydrated || !isAuthenticated) {
    return (
      <div
        role="status"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg-canvas)]"
      >
        <span
          aria-hidden="true"
          className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border-subtle)] border-t-[#FF5A1F] motion-reduce:animate-none"
        />
        <p className="text-sm text-[var(--text-muted)]">Checking your session…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:border focus:border-[#FF5A1F] focus:bg-[var(--bg-surface)] focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1600px] flex-1 p-4 outline-none sm:p-6 lg:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}