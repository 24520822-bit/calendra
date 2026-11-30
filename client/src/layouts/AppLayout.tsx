import { Suspense } from "react";
import {
  CalendarDays,
  CalendarRange,
  ContactRound,
  LogOut,
  UsersRound,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import Brand from "@/components/common/Brand";
import ContactAvatar from "@/components/common/ContactAvatar";
import { LoadingState } from "@/components/common/DirectoryState";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth.context";
import { cn } from "@/lib/utils";

const links = [
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/appointments", label: "Appointments", icon: CalendarRange },
  { to: "/customers", label: "Customers", icon: ContactRound },
  { to: "/staff", label: "Staff", icon: UsersRound },
];

export default function AppLayout() {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <aside className="border-b bg-white lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:border-b">
          <Brand />
          <Button
            className="lg:hidden"
            type="button"
            variant="ghost"
            onClick={signOut}
          >
            <LogOut aria-hidden="true" /> Sign out
          </Button>
        </div>
        <nav
          aria-label="Main navigation"
          className="flex flex-wrap gap-1 px-3 pb-3 sm:px-5 lg:flex-col lg:px-4 lg:pt-5"
        >
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand sm:px-3",
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )
              }
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="hidden h-16 items-center justify-end gap-5 border-b bg-white px-8 lg:flex">
          {user && (
            <div className="flex min-w-0 items-center gap-2.5">
              <ContactAvatar name={user.name} />
              <span className="max-w-64 truncate text-sm font-medium">
                {user.name}
              </span>
            </div>
          )}
          <Button type="button" variant="ghost" onClick={signOut}>
            <LogOut aria-hidden="true" /> Sign out
          </Button>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl px-4 py-7 outline-none sm:px-7 sm:py-9 lg:px-8 lg:py-10"
        >
          <Suspense fallback={<LoadingState label="Loading page…" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
