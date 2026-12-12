"use client";

import { useState } from "react";
import { Plus, CheckCircle, XCircle, MessageSquare, DollarSign } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { useIsMounted } from "@/hooks/useIsMounted";
import {
  useGetMyLoansQuery,
  useGetAllLoansQuery,
  useApplyLoanMutation,
  useStaffReviewLoanMutation,
  useAdminReviewLoanMutation,
  useRepayLoanMutation,
} from "@/store/api/bankingApi";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]";
const buttonBase = `inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-3 text-sm font-medium transition-colors duration-150 disabled:cursor-default disabled:opacity-60 ${focusRing}`;
const primaryButton = `${buttonBase} bg-[#FF5A1F] text-[#1a0a04] hover:bg-[#e54e17]`;
const quietButton = `${buttonBase} border border-[var(--border-subtle)] hover:border-[var(--text-muted)]`;
const inputClass = `h-10 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[#FF5A1F] ${focusRing}`;
const panelClass = "rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]";

const money = (value: unknown) => `$${Number(value).toLocaleString("en-US")}`;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm text-[var(--text-muted)]">
      <span className="mb-2 block">{label}</span>
      {children}
    </label>
  );
}

export default function LoansPage() {
  const { user } = useAppSelector((state) => state.auth);
  const { accounts } = useAppSelector((state) => state.account);
  const { theme } = useAppSelector((state) => state.ui);
  const mounted = useIsMounted();
  const isDark = (mounted ? theme : "dark") === "dark";
  const dangerText = isDark ? "text-red-400" : "text-red-700";
  const successText = isDark ? "text-[#00E676]" : "text-green-700";
  const warningText = isDark ? "text-amber-400" : "text-amber-700";

  const isAdmin = user?.role === "admin";
  const isStaff = user?.role === "bank_staff";
  const isCustomer = user?.role === "customer";

  const myQuery = useGetMyLoansQuery(undefined, { skip: !isCustomer });
  const allQuery = useGetAllLoansQuery({ page: 1, limit: 30 }, { skip: isCustomer });
  const activeQuery = isCustomer ? myQuery : allQuery;

  const [applyLoan, { isLoading: isApplying }] = useApplyLoanMutation();
  const [staffReview, { isLoading: isForwarding }] = useStaffReviewLoanMutation();
  const [adminReview, { isLoading: isReviewing }] = useAdminReviewLoanMutation();
  const [repayLoan, { isLoading: isRepaying }] = useRepayLoanMutation();

  const [showApply, setShowApply] = useState(false);
  const [applyForm, setApplyForm] = useState({
    accountId: accounts[0]?.id || 0,
    loanType: "personal" as "personal" | "home" | "business" | "education",
    requestedAmount: "",
    durationMonths: "12",
    monthlyIncome: "",
    employmentStatus: "Employed",
    applicationDescription: "",
  });

  const [staffNoteModal, setStaffNoteModal] = useState<string | null>(null);
  const [internalNotes, setInternalNotes] = useState("");

  const [repayLoanModal, setRepayLoanModal] = useState<string | null>(null);
  const [repayForm, setRepayForm] = useState({
    accountId: accounts[0]?.id || 0,
    amount: "",
    pin: "",
  });

  // `at` is where to show it: "page", "apply", "notes", "repay" or a loan ID
  const [feedback, setFeedback] = useState<{ at: string; ok: boolean; text: string } | null>(null);

  const loans = activeQuery.data?.loans || [];

  const succeed = (text: string) => setFeedback({ at: "page", ok: true, text });
  const fail = (at: string, err: any, fallback: string) =>
    setFeedback({ at, ok: false, text: err?.data?.message || fallback });

  const messageFor = (at: string) =>
    feedback?.at === at && (
      <p
        role={feedback.ok ? "status" : "alert"}
        className={`text-sm ${feedback.ok ? successText : dangerText}`}
      >
        {feedback.text}
      </p>
    );

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await applyLoan({
        accountId: applyForm.accountId || accounts[0]?.id,
        loanType: applyForm.loanType,
        requestedAmount: Number(applyForm.requestedAmount),
        durationMonths: Number(applyForm.durationMonths),
        monthlyIncome: Number(applyForm.monthlyIncome),
        employmentStatus: applyForm.employmentStatus,
        applicationDescription: applyForm.applicationDescription || undefined,
      }).unwrap();
      setShowApply(false);
      succeed("Loan application submitted.");
    } catch (err) {
      fail("apply", err, "Couldn’t submit the application.");
    }
  };

  const handleStaffReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffNoteModal) return;
    setFeedback(null);
    try {
      await staffReview({ id: staffNoteModal, internalNotes, forwardToAdmin: true }).unwrap();
      setStaffNoteModal(null);
      setInternalNotes("");
      succeed("Notes saved and forwarded to an admin.");
    } catch (err) {
      fail("notes", err, "Couldn’t forward the application.");
    }
  };

  const handleAdminReview = async (id: string, action: "approve" | "reject") => {
    setFeedback(null);
    try {
      await adminReview(
        action === "approve"
          ? { id, action }
          : { id, action, rejectionReason: "Credit eligibility requirements not met" }
      ).unwrap();
      succeed(`Loan ${id} ${action === "approve" ? "approved" : "rejected"}.`);
    } catch (err) {
      fail(id, err, `Couldn’t ${action} this loan.`);
    }
  };

  const handleRepay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayLoanModal) return;
    setFeedback(null);
    try {
      const res = await repayLoan({
        id: repayLoanModal,
        accountId: repayForm.accountId || accounts[0]?.id,
        amount: Number(repayForm.amount),
        transactionPin: repayForm.pin,
      }).unwrap();
      setRepayLoanModal(null);
      setRepayForm({ accountId: accounts[0]?.id || 0, amount: "", pin: "" });
      succeed(res.message);
    } catch (err) {
      fail("repay", err, "Repayment failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {isCustomer ? "My loans" : "Loans"}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {isCustomer
              ? "Apply for a loan and pay your installments"
              : isStaff
                ? "Review applications and forward them with notes"
                : "Approve, disburse or reject applications"}
          </p>
        </div>

        {isCustomer && (
          <button
            type="button"
            aria-expanded={showApply}
            onClick={() => {
              setFeedback(null);
              setShowApply(!showApply);
            }}
            className={showApply ? quietButton : primaryButton}
          >
            {!showApply && <Plus className="h-4 w-4" strokeWidth={1.5} />}
            {showApply ? "Cancel" : "Apply for a loan"}
          </button>
        )}
      </div>

      {messageFor("page")}

      {showApply && isCustomer && (
        <form onSubmit={handleApply} className={`${panelClass} grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3`}>
          <Field label="Disbursement account">
            <select
              autoFocus
              value={applyForm.accountId || accounts[0]?.id || ""}
              onChange={(e) => setApplyForm({ ...applyForm, accountId: Number(e.target.value) })}
              className={`${inputClass} capitalize`}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.accountType} ({acc.accountNumber})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Loan type">
            <select
              value={applyForm.loanType}
              onChange={(e) => setApplyForm({ ...applyForm, loanType: e.target.value as any })}
              className={inputClass}
            >
              <option value="personal">Personal loan</option>
              <option value="home">Home loan</option>
              <option value="business">Business loan</option>
              <option value="education">Education loan</option>
            </select>
          </Field>
          <Field label="Requested amount ($)">
            <input type="number" required min={100} placeholder="e.g. 10000" className={inputClass}
              value={applyForm.requestedAmount}
              onChange={(e) => setApplyForm({ ...applyForm, requestedAmount: e.target.value })} />
          </Field>
          <Field label="Duration (months)">
            <input type="number" required min={6} max={120} className={inputClass}
              value={applyForm.durationMonths}
              onChange={(e) => setApplyForm({ ...applyForm, durationMonths: e.target.value })} />
          </Field>
          <Field label="Monthly income ($)">
            <input type="number" required min={100} placeholder="e.g. 5000" className={inputClass}
              value={applyForm.monthlyIncome}
              onChange={(e) => setApplyForm({ ...applyForm, monthlyIncome: e.target.value })} />
          </Field>
          <Field label="Employment status">
            <input type="text" required className={inputClass}
              value={applyForm.employmentStatus}
              onChange={(e) => setApplyForm({ ...applyForm, employmentStatus: e.target.value })} />
          </Field>
          <div className="space-y-3 sm:col-span-2 lg:col-span-3">
            <button type="submit" disabled={isApplying || accounts.length === 0} className={primaryButton}>
              {isApplying ? "Submitting…" : "Submit application"}
            </button>
            {accounts.length === 0 && (
              <p className={`text-sm ${warningText}`}>You need a bank account before you can apply.</p>
            )}
            {messageFor("apply")}
          </div>
        </form>
      )}

      {staffNoteModal && isStaff && (
        <form key={staffNoteModal} onSubmit={handleStaffReview} className={`${panelClass} space-y-4 p-6`}>
          <Field label={`Review notes for ${staffNoteModal}`}>
            <textarea
              required
              autoFocus
              rows={3}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Income and credit checks"
              className={`${inputClass} h-auto py-2`}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={isForwarding} className={primaryButton}>
              {isForwarding ? "Forwarding…" : "Save and forward"}
            </button>
            <button type="button" onClick={() => setStaffNoteModal(null)} className={quietButton}>
              Cancel
            </button>
          </div>
          {messageFor("notes")}
        </form>
      )}

      {repayLoanModal && isCustomer && (
        <form key={repayLoanModal} onSubmit={handleRepay} className={`${panelClass} grid grid-cols-1 items-end gap-4 p-6 sm:grid-cols-4`}>
          <h3 className="text-base font-semibold sm:col-span-4">
            Pay installment for <span className="font-mono">{repayLoanModal}</span>
          </h3>
          <Field label="Pay from account">
            <select
              value={repayForm.accountId || accounts[0]?.id || ""}
              onChange={(e) => setRepayForm({ ...repayForm, accountId: Number(e.target.value) })}
              className={`${inputClass} capitalize`}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.accountType} ({money(acc.balance)})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Amount ($)">
            <input type="number" required autoFocus min={1} step="0.01" className={inputClass}
              value={repayForm.amount}
              onChange={(e) => setRepayForm({ ...repayForm, amount: e.target.value })} />
          </Field>
          <Field label="Transaction PIN">
            <input type="password" required inputMode="numeric" autoComplete="off" maxLength={4}
              pattern="\d{4}" title="Enter exactly 4 digits" className={inputClass}
              value={repayForm.pin}
              onChange={(e) => setRepayForm({ ...repayForm, pin: e.target.value })} />
          </Field>
          <div className="flex gap-2">
            <button type="submit" disabled={isRepaying} className={`flex-1 ${primaryButton}`}>
              {isRepaying ? "Paying…" : "Pay now"}
            </button>
            <button type="button" onClick={() => setRepayLoanModal(null)} className={quietButton}>
              Cancel
            </button>
          </div>
          <div className="sm:col-span-4">{messageFor("repay")}</div>
        </form>
      )}

      {activeQuery.isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading loans…</p>
      ) : activeQuery.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className={`text-sm ${dangerText}`}>Couldn’t load loans.</p>
          <button type="button" onClick={() => activeQuery.refetch()} className={quietButton}>
            Try again
          </button>
        </div>
      ) : loans.length === 0 ? (
        <p className={`${panelClass} py-12 text-center text-sm text-[var(--text-muted)]`}>
          No loan applications yet
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {loans.map((loan) => {
            const isOpen = loan.status === "pending" || loan.status === "under_review";
            const showRemaining =
              (loan.status === "active" || loan.status === "completed") &&
              loan.remainingBalance != null;
            const statusColor =
              loan.status === "active" || loan.status === "completed"
                ? successText
                : loan.status === "rejected"
                  ? dangerText
                  : warningText;
            const figures = [
              ["Requested", money(loan.requestedAmount)],
              showRemaining
                ? ["Remaining balance", money(loan.remainingBalance)]
                : ["Monthly income", money(loan.monthlyIncome)],
              ...(loan.monthlyInstallment ? [["Monthly EMI", money(loan.monthlyInstallment)]] : []),
              ["Interest rate", `${loan.interestRate}%`],
            ];

            return (
              <div key={loan.id} className={`${panelClass} flex flex-col justify-between gap-4 p-6`}>
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium capitalize">{loan.loanType} loan</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        <span className="font-mono">{loan.loanId}</span> · {loan.durationMonths} months
                      </p>
                    </div>
                    <span className={`flex items-center gap-2 text-xs ${statusColor}`}>
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                      <span className="first-letter:uppercase">
                        {loan.status.split("_").join(" ")}
                      </span>
                    </span>
                  </div>

                  {loan.userName && !isCustomer && (
                    <p className="text-sm">
                      {loan.userName}{" "}
                      <span className="text-[var(--text-muted)]">{loan.userEmail}</span>
                    </p>
                  )}

                  <dl className="grid grid-cols-2 gap-4 border-t border-[var(--border-subtle)] pt-4">
                    {figures.map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-xs text-[var(--text-muted)]">{label}</dt>
                        <dd className="mt-1 text-lg font-medium tabular-nums tracking-tight">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  {loan.internalNotes && !isCustomer && (
                    <p className="rounded-[10px] bg-[var(--bg-elevated)] p-3 text-xs">
                      <span className="text-[var(--text-muted)]">Staff note: </span>
                      {loan.internalNotes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {isCustomer && loan.status === "active" && (
                    <button
                      type="button"
                      className={`flex-1 ${quietButton}`}
                      onClick={() => {
                        setFeedback(null);
                        setRepayLoanModal(loan.loanId);
                        setRepayForm({
                          accountId: accounts[0]?.id || 0,
                          amount: loan.monthlyInstallment || "",
                          pin: "",
                        });
                      }}
                    >
                      <DollarSign className="h-4 w-4" strokeWidth={1.5} /> Pay installment
                    </button>
                  )}

                  {isStaff && isOpen && (
                    <button
                      type="button"
                      className={`flex-1 ${quietButton}`}
                      onClick={() => {
                        setFeedback(null);
                        setInternalNotes("");
                        setStaffNoteModal(loan.loanId);
                      }}
                    >
                      <MessageSquare className="h-4 w-4" strokeWidth={1.5} /> Review and forward
                    </button>
                  )}

                  {isAdmin && isOpen && (
                    <>
                      <button type="button" disabled={isReviewing} className={`flex-1 ${quietButton} ${successText}`}
                        onClick={() => handleAdminReview(loan.loanId, "approve")}>
                        <CheckCircle className="h-4 w-4" strokeWidth={1.5} /> Approve and disburse
                      </button>
                      <button type="button" disabled={isReviewing} className={`${quietButton} ${dangerText}`}
                        onClick={() => handleAdminReview(loan.loanId, "reject")}>
                        <XCircle className="h-4 w-4" strokeWidth={1.5} /> Reject
                      </button>
                    </>
                  )}
                </div>
                {messageFor(loan.loanId)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}