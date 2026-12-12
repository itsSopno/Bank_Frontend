"use client";

import { useState } from "react";
import { Search, ShieldBan, CheckCircle, Eye, UserPlus } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { useIsMounted } from "@/hooks/useIsMounted";
import {
  useGetAllCustomersQuery,
  useUpdateCustomerStatusMutation,
  useGetCustomerByIdQuery,
  useRegisterMutation,
} from "@/store/api/bankingApi";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]";

const buttonBase = `inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-3 text-sm font-medium transition-colors duration-150 disabled:cursor-default disabled:opacity-60 ${focusRing}`;
const primaryButton = `${buttonBase} bg-[#FF5A1F] text-[#1a0a04] hover:bg-[#e54e17]`;
const quietButton = `${buttonBase} border border-[var(--border-subtle)] hover:border-[var(--text-muted)]`;

const inputClass = `h-10 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm focus:border-[#FF5A1F] ${focusRing}`;
const panelClass = "rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  address: "",
  transactionPin: "",
};

const fields: {
  key: keyof typeof emptyForm;
  label: string;
  type: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}[] = [
    { key: "name", label: "Full name", type: "text", required: true },
    { key: "email", label: "Email address", type: "email", required: true },
    { key: "phone", label: "Phone (optional)", type: "tel" },
    { key: "address", label: "Address (optional)", type: "text" },
    { key: "password", label: "Initial password", type: "password", required: true, minLength: 6 },
    { key: "transactionPin", label: "4-digit PIN", type: "password", required: true, maxLength: 4, pattern: "\\d{4}" },
  ];

const money = (value: unknown) => `$${Number(value).toLocaleString("en-US")}`;

export default function CustomersManagementPage() {
  const { user } = useAppSelector((state) => state.auth);
  const { theme } = useAppSelector((state) => state.ui);
  const mounted = useIsMounted();
  const isDark = (mounted ? theme : "dark") === "dark";
  const isAdmin = user?.role === "admin";
  const dangerText = isDark ? "text-red-400" : "text-red-700";
  const successText = isDark ? "text-[#00E676]" : "text-green-700";

  const [search, setSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetAllCustomersQuery({
    page: 1,
    limit: 30,
    search,
  });

  // currentData never shows the previously selected customer while the next one loads
  const { currentData: details, isError: detailsFailed } = useGetCustomerByIdQuery(
    selectedCustomerId || 0,
    { skip: !selectedCustomerId }
  );

  const [updateStatus, { isLoading: isUpdating }] = useUpdateCustomerStatusMutation();
  const [registerCustomer, { isLoading: isRegistering }] = useRegisterMutation();
  const [showRegister, setShowRegister] = useState(false);
  const [regForm, setRegForm] = useState(emptyForm);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const customers = data?.customers || [];

  const toggleRegister = () => {
    setNotice(null);
    setRegForm(emptyForm);
    setShowRegister(!showRegister);
  };

  const handleRegisterCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await registerCustomer({ ...regForm, role: "customer" }).unwrap();
      setShowRegister(false);
      setRegForm(emptyForm);
      setNotice({ ok: true, text: "Customer registered with a savings account." });
    } catch (err: any) {
      setNotice({
        ok: false,
        text:
          err?.data?.errors?.[0]?.message ||
          err?.data?.message ||
          "Couldn’t register the customer.",
      });
    }
  };

  const handleToggleStatus = async (id: number, status: string) => {
    setNotice(null);
    try {
      await updateStatus({ id, status: status === "active" ? "blocked" : "active" }).unwrap();
    } catch (err: any) {
      setNotice({ ok: false, text: err?.data?.message || "Couldn’t change the customer’s status." });
    }
  };

  const statusBadge = (status: string) => (
    <span
      className={`inline-flex items-center gap-2 text-xs capitalize ${status === "active" ? successText : dangerText
        }`}
    >
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
      {status}
    </span>
  );

  const message = (text: string) => (
    <tr>
      <td colSpan={6} className="px-4 py-12 text-center text-[var(--text-muted)]">
        {text}
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Customers</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Find customers, view their accounts and manage access
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              strokeWidth={1.5}
            />
            <input
              type="search"
              aria-label="Search customers"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email or phone"
              className={`${inputClass} pl-10`}
            />
          </div>
          <button
            type="button"
            aria-expanded={showRegister}
            onClick={toggleRegister}
            className={showRegister ? quietButton : primaryButton}
          >
            {!showRegister && <UserPlus className="h-4 w-4" strokeWidth={1.5} />}
            {showRegister ? "Cancel" : "Register customer"}
          </button>
        </div>
      </div>

      {notice && (
        <p
          role={notice.ok ? "status" : "alert"}
          className={`${panelClass} px-4 py-3 text-sm ${notice.ok ? successText : dangerText}`}
        >
          {notice.text}
        </p>
      )}

      {showRegister && (
        <form
          onSubmit={handleRegisterCustomer}
          className={`${panelClass} grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3`}
        >
          {fields.map(({ key, label, ...attributes }, i) => (
            <label key={key} className="block text-sm text-[var(--text-muted)]">
              <span className="mb-2 block">{label}</span>
              <input
                {...attributes}
                autoFocus={i === 0}
                autoComplete={attributes.type === "password" ? "new-password" : "off"}
                inputMode={key === "transactionPin" ? "numeric" : undefined}
                value={regForm[key]}
                onChange={(e) => setRegForm({ ...regForm, [key]: e.target.value })}
                className={`${inputClass} text-[var(--text-primary)]`}
              />
            </label>
          ))}
          <div className="sm:col-span-2 lg:col-span-3">
            <button type="submit" disabled={isRegistering} className={primaryButton}>
              {isRegistering ? "Creating…" : "Create customer"}
            </button>
          </div>
        </form>
      )}

      {selectedCustomerId && (
        <section key={selectedCustomerId} className={`${panelClass} space-y-6 p-6`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">
                {details?.customer.name ??
                  (detailsFailed ? "Couldn’t load this customer" : "Loading customer…")}
              </h3>
              {details && (
                <p className="text-sm text-[var(--text-muted)]">
                  {details.customer.email} · {details.customer.phone || "No phone"}
                </p>
              )}
            </div>
            <button type="button" autoFocus onClick={() => setSelectedCustomerId(null)} className={quietButton}>
              Close
            </button>
          </div>

          {details && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {details.accounts.map((acc) => (
                <div key={acc.id} className="rounded-[10px] bg-[var(--bg-elevated)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm capitalize">{acc.accountType}</span>
                    {statusBadge(acc.status)}
                  </div>
                  <p className="mt-3 text-2xl font-medium tabular-nums tracking-tight">
                    {money(acc.balance)}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">{acc.accountNumber}</p>
                </div>
              ))}
            </div>
          )}

          {details && details.recentTransactions?.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">Recent transactions</h4>
              <ul className="max-h-44 divide-y divide-[var(--border-subtle)] overflow-y-auto text-xs">
                {details.recentTransactions.map((t) => (
                  <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span className="font-mono">{t.transactionId}</span>
                    <span className="capitalize text-[var(--text-muted)]">
                      {t.transactionType.split("_").join(" ")}
                    </span>
                    <span className="font-medium tabular-nums">{money(t.amount)}</span>
                    <span className="capitalize text-[var(--text-muted)]">{t.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <div className={`${panelClass} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
            <tr>
              {["ID", "Name", "Email", "Status", "Joined"].map((heading) => (
                <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
              ))}
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {isLoading ? (
              message("Loading customers…")
            ) : isError ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <p role="alert" className={`mb-3 ${dangerText}`}>Couldn’t load customers.</p>
                  <button type="button" onClick={() => refetch()} className={quietButton}>
                    Try again
                  </button>
                </td>
              </tr>
            ) : customers.length === 0 ? (
              message(search ? `No customers match “${search}”` : "No customers yet")
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-[var(--bg-elevated)]">
                  <td className="px-4 py-3 font-mono text-xs text-[var(--text-muted)]">{c.id}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{c.email}</td>
                  <td className="px-4 py-3">{statusBadge(c.status)}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[var(--text-muted)]">
                    {new Date(c.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setSelectedCustomerId(c.id)} className={quietButton}>
                        <Eye className="h-4 w-4" strokeWidth={1.5} /> Details
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleToggleStatus(c.id, c.status)}
                          className={`${quietButton} ${c.status === "active" ? dangerText : ""}`}
                        >
                          {c.status === "active" ? (
                            <ShieldBan className="h-4 w-4" strokeWidth={1.5} />
                          ) : (
                            <CheckCircle className="h-4 w-4" strokeWidth={1.5} />
                          )}
                          {c.status === "active" ? "Block" : "Activate"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}