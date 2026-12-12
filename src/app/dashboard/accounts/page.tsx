"use client";

import { useState } from "react";
import { Download, Lock, Unlock, Plus, SlidersHorizontal } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { useIsMounted } from "@/hooks/useIsMounted";
import {
  useGetMyAccountsQuery,
  useGetAllAccountsQuery,
  useCreateAccountMutation,
  useUpdateAccountStatusMutation,
  useUpdateAccountLimitsMutation,
} from "@/store/api/bankingApi";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]";

const buttonBase = `flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-3 text-sm font-medium transition-colors duration-150 disabled:cursor-default disabled:opacity-60 ${focusRing}`;
const primaryButton = `${buttonBase} bg-[#FF5A1F] text-[#1a0a04] hover:bg-[#e54e17]`;
const quietButton = `${buttonBase} border border-[var(--border-subtle)] hover:border-[var(--text-muted)]`;

const inputClass = `h-10 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm focus:border-[#FF5A1F] ${focusRing}`;
const labelClass = "mb-2 block text-sm text-[var(--text-muted)]";
const formClass =
  "grid grid-cols-1 items-end gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:grid-cols-4";

const money = (value: unknown, digits = 0) =>
  `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: 2,
  })}`;

export default function AccountsPage() {
  const { user, token } = useAppSelector((state) => state.auth);
  const { theme } = useAppSelector((state) => state.ui);
  const mounted = useIsMounted();
  const isDark = (mounted ? theme : "dark") === "dark";
  const dangerText = isDark ? "text-red-400" : "text-red-700";
  const successText = isDark ? "text-[#00E676]" : "text-green-700";

  const isAdmin = user?.role === "admin";
  const isStaff = user?.role === "bank_staff";
  const isStaffOrAdmin = isAdmin || isStaff;

  const myQuery = useGetMyAccountsQuery(undefined, { skip: isStaffOrAdmin });
  const allQuery = useGetAllAccountsQuery(
    { page: 1, limit: 50 },
    { skip: !isStaffOrAdmin }
  );
  const activeQuery = isStaffOrAdmin ? allQuery : myQuery;

  const [createAccount, { isLoading: isCreating }] = useCreateAccountMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateAccountStatusMutation();
  const [updateLimits, { isLoading: isSaving }] = useUpdateAccountLimitsMutation();

  const [showCreate, setShowCreate] = useState(false);
  const [newAccForm, setNewAccForm] = useState({
    userId: "",
    accountType: "savings" as "savings" | "current" | "business",
    initialDeposit: "0",
  });

  const [editingLimitAccId, setEditingLimitAccId] = useState<number | null>(null);
  const [limitForm, setLimitForm] = useState({
    dailyTransferLimit: "50000",
    maxSingleTransactionLimit: "25000",
    minBalance: "500",
  });

  // Where the last failure happened: "create", "limits" or an account id
  const [error, setError] = useState<{ at: string | number; message: string } | null>(null);

  const accounts = activeQuery.data?.accounts || [];
  const editingAccount = accounts.find((a) => a.id === editingLimitAccId);

  const fail = (at: string | number, err: any, fallback: string) =>
    setError({ at, message: err?.data?.message || fallback });

  const errorFor = (at: string | number) =>
    error?.at === at && (
      <p role="alert" className={`text-sm sm:col-span-4 ${dangerText}`}>
        {error.message}
      </p>
    );

  const handleDownloadStatementCSV = async (accountId: number, accNum: string) => {
    setError(null);
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "https://bank-backend-1-a7gc.onrender.com/api";
    try {
      const res = await fetch(`${apiBase}/accounts/${accountId}/statement?format=csv`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Download failed");
      const url = window.URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `statement-${accNum}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      fail(accountId, err, "Couldn’t download the statement. Try again.");
    }
  };

  const handleToggleStatus = async (id: number, status: string) => {
    setError(null);
    try {
      await updateStatus({
        id,
        status: status === "active" ? "frozen" : "active",
      }).unwrap();
    } catch (err) {
      fail(id, err, "Couldn’t change the account status.");
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createAccount({
        userId: Number(newAccForm.userId),
        accountType: newAccForm.accountType,
        initialDeposit: Number(newAccForm.initialDeposit),
      }).unwrap();
      setShowCreate(false);
      setNewAccForm({ userId: "", accountType: "savings", initialDeposit: "0" });
    } catch (err) {
      fail("create", err, "Couldn’t create the account.");
    }
  };

  const handleSaveLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLimitAccId) return;
    setError(null);
    try {
      await updateLimits({
        id: editingLimitAccId,
        dailyTransferLimit: Number(limitForm.dailyTransferLimit),
        maxSingleTransactionLimit: Number(limitForm.maxSingleTransactionLimit),
        minBalance: Number(limitForm.minBalance),
      }).unwrap();
      setEditingLimitAccId(null);
    } catch (err) {
      fail("limits", err, "Couldn’t save the limits.");
    }
  };

  const limitFields = [
    { key: "dailyTransferLimit", label: "Daily transfer limit ($)" },
    { key: "maxSingleTransactionLimit", label: "Single transaction limit ($)" },
    { key: "minBalance", label: "Minimum balance ($)" },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {isStaffOrAdmin ? "Bank accounts" : "My accounts"}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {isStaffOrAdmin
              ? "Customer accounts, statuses and transaction limits"
              : "Balances, account details and statements"}
          </p>
        </div>

        {isStaffOrAdmin && (
          <button
            type="button"
            aria-expanded={showCreate}
            onClick={() => setShowCreate(!showCreate)}
            className={showCreate ? quietButton : primaryButton}
          >
            {!showCreate && <Plus className="h-4 w-4" strokeWidth={1.5} />}
            {showCreate ? "Cancel" : "Open account"}
          </button>
        )}
      </div>

      {showCreate && isStaffOrAdmin && (
        <form onSubmit={handleCreateAccount} className={formClass}>
          <div>
            <label htmlFor="userId" className={labelClass}>Customer user ID</label>
            <input
              id="userId"
              type="number"
              required
              autoFocus
              value={newAccForm.userId}
              onChange={(e) => setNewAccForm({ ...newAccForm, userId: e.target.value })}
              placeholder="e.g. 3"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="accountType" className={labelClass}>Account type</label>
            <select
              id="accountType"
              value={newAccForm.accountType}
              onChange={(e) =>
                setNewAccForm({ ...newAccForm, accountType: e.target.value as any })
              }
              className={inputClass}
            >
              <option value="savings">Savings</option>
              <option value="current">Current</option>
              <option value="business">Business</option>
            </select>
          </div>
          <div>
            <label htmlFor="initialDeposit" className={labelClass}>Initial deposit ($)</label>
            <input
              id="initialDeposit"
              type="number"
              min={0}
              value={newAccForm.initialDeposit}
              onChange={(e) =>
                setNewAccForm({ ...newAccForm, initialDeposit: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <button type="submit" disabled={isCreating} className={primaryButton}>
            {isCreating ? "Creating…" : "Create account"}
          </button>
          {errorFor("create")}
        </form>
      )}

      {editingLimitAccId && isAdmin && (
        // key moves focus (and scroll) here when another account is picked
        <form key={editingLimitAccId} onSubmit={handleSaveLimits} className={formClass}>
          <h3 className="text-base font-semibold sm:col-span-4">
            Limits for account{" "}
            <span className="font-mono">{editingAccount?.accountNumber}</span>
          </h3>
          {limitFields.map(({ key, label }, i) => (
            <div key={key}>
              <label htmlFor={key} className={labelClass}>{label}</label>
              <input
                id={key}
                type="number"
                min={0}
                required
                autoFocus={i === 0}
                value={limitForm[key]}
                onChange={(e) => setLimitForm({ ...limitForm, [key]: e.target.value })}
                className={inputClass}
              />
            </div>
          ))}
          <div className="flex gap-2">
            <button type="submit" disabled={isSaving} className={`flex-1 ${primaryButton}`}>
              {isSaving ? "Saving…" : "Save limits"}
            </button>
            <button type="button" onClick={() => setEditingLimitAccId(null)} className={quietButton}>
              Cancel
            </button>
          </div>
          {errorFor("limits")}
        </form>
      )}

      {activeQuery.isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading accounts…</p>
      ) : activeQuery.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className={`text-sm ${dangerText}`}>Couldn’t load accounts.</p>
          <button type="button" onClick={() => activeQuery.refetch()} className={quietButton}>
            Try again
          </button>
        </div>
      ) : accounts.length === 0 ? (
        <p className="rounded-2xl border border-[var(--border-subtle)] p-8 text-center text-sm text-[var(--text-muted)]">
          No accounts yet
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => {
            const isActive = acc.status === "active";
            return (
              <div
                key={acc.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium capitalize">{acc.accountType} account</p>
                      {acc.userName && (
                        <p className="text-xs text-[var(--text-muted)]">{acc.userName}</p>
                      )}
                    </div>
                    <span
                      className={`flex items-center gap-2 text-xs capitalize ${isActive ? successText : dangerText
                        }`}
                    >
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                      {acc.status}
                    </span>
                  </div>

                  <p className="mt-6 text-3xl font-medium tabular-nums tracking-tight">
                    {money(acc.balance, 2)}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                    {acc.accountNumber}
                  </p>

                  <dl className="mt-6 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs">
                    {[
                      ["Daily limit", acc.dailyTransferLimit],
                      ["Single transaction limit", acc.maxSingleTransactionLimit],
                      ["Minimum balance", acc.minBalance],
                    ].map(([label, value]) => (
                      <div key={String(label)} className="flex justify-between gap-3">
                        <dt className="text-[var(--text-muted)]">{label}</dt>
                        <dd className="tabular-nums">{money(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadStatementCSV(acc.id, acc.accountNumber)}
                    className={`flex-1 whitespace-nowrap ${quietButton}`}
                  >
                    <Download className="h-4 w-4" strokeWidth={1.5} /> CSV statement
                  </button>

                  {isStaffOrAdmin && (
                    <button
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() => handleToggleStatus(acc.id, acc.status)}
                      className={`${quietButton} ${isActive ? dangerText : ""}`}
                    >
                      {isActive ? (
                        <Lock className="h-4 w-4" strokeWidth={1.5} />
                      ) : (
                        <Unlock className="h-4 w-4" strokeWidth={1.5} />
                      )}
                      {isActive ? "Freeze" : "Unfreeze"}
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setEditingLimitAccId(acc.id);
                        setLimitForm({
                          dailyTransferLimit: acc.dailyTransferLimit,
                          maxSingleTransactionLimit: acc.maxSingleTransactionLimit,
                          minBalance: acc.minBalance,
                        });
                      }}
                      className={quietButton}
                    >
                      <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} /> Limits
                    </button>
                  )}
                </div>
                {error?.at === acc.id && <div className="mt-3">{errorFor(acc.id)}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}