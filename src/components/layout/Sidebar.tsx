"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  History,
  Landmark,
  Users,
  ShieldAlert,
  LogOut,
  X,
  ArrowDownUp,
  Sun,
  Moon,
  Bell,
  UserCog,
  Home,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearCredentials } from "@/store/slices/authSlice";
import { clearAccountState } from "@/store/slices/accountSlice";
import { setSidebarOpen, toggleTheme } from "@/store/slices/uiSlice";
import { useIsMounted } from "@/hooks/useIsMounted";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: ("admin" | "bank_staff" | "customer")[];
}

const everyone: NavItem["roles"] = ["admin", "bank_staff", "customer"];
const team: NavItem["roles"] = ["admin", "bank_staff"];

const navItems: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, roles: everyone },
  { label: "Accounts", href: "/dashboard/accounts", icon: Wallet, roles: everyone },
  { label: "Fund transfer", href: "/dashboard/transfer", icon: ArrowLeftRight, roles: ["customer"] },
  { label: "Deposit and withdraw", href: "/dashboard/requests", icon: ArrowDownUp, roles: ["customer"] },
  { label: "Transactions", href: "/dashboard/transactions", icon: History, roles: everyone },
  { label: "Loans", href: "/dashboard/loans", icon: Landmark, roles: everyone },
  { label: "Customers", href: "/dashboard/customers", icon: Users, roles: team },
  { label: "Pending reviews", href: "/dashboard/reviews", icon: ShieldAlert, roles: team },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell, roles: everyone },
  { label: "Profile and PIN", href: "/dashboard/profile", icon: UserCog, roles: everyone },
];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FF5A1F]";
const itemClass = `flex h-10 w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 text-sm transition-colors duration-150 hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] ${focusRing}`;
const quietItem = `${itemClass} text-[var(--text-muted)]`;

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const mounted = useIsMounted();
  const { user } = useAppSelector((state) => state.auth);
  const { theme, sidebarOpen } = useAppSelector((state) => state.ui);
  const isDark = (mounted ? theme : "dark") === "dark";
  const currentUser = mounted ? user : null;

  const close = () => dispatch(setSidebarOpen(false));

  const handleLogout = () => {
    dispatch(clearCredentials());
    dispatch(clearAccountState());
    router.push("/login");
  };

  const filteredNav = navItems.filter((item) =>
    currentUser ? item.roles.includes(currentUser.role) : false
  );

  return (
    <>
      {sidebarOpen && (
        <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={close} />
      )}

      {/* invisible when closed on mobile, so hidden links can't be tabbed to */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-[transform,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:visible lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${sidebarOpen ? "visible translate-x-0" : "invisible -translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between px-6 py-6">
          <Link href="/dashboard" onClick={close} className={`flex items-center gap-2 rounded-lg ${focusRing}`}>
            <span aria-hidden="true" className="relative h-9 w-9">
              <span className="absolute left-1 top-1 h-4 w-4 rounded-sm bg-[#FF5A1F]" />
              <span className="absolute bottom-1 right-1 h-4 w-4 rounded-sm bg-[var(--text-primary)]" />
            </span>
            <span className="text-xl font-semibold tracking-tight">
              Nova<span className="text-[#FF5A1F]">Bank</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] lg:hidden ${focusRing}`}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <nav aria-label="Main" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? `${itemClass} bg-[var(--bg-elevated)] font-medium text-[var(--text-primary)]`
                    : quietItem
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span className="flex-1">{item.label}</span>
                {/* the orange square from the logo marks the current page */}
                {isActive && <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-[#FF5A1F]" />}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-[var(--border-subtle)] p-4">
          <Link href="/" onClick={close} className={quietItem}>
            <Home className="h-4 w-4" strokeWidth={1.5} />
            Back to home
          </Link>

          <button type="button" onClick={() => dispatch(toggleTheme())} className={quietItem}>
            {isDark ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
            {isDark ? "Light mode" : "Dark mode"}
          </button>

          <button type="button" onClick={handleLogout} className={quietItem}>
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}