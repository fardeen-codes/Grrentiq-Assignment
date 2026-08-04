"use client";
import { LayoutDashboard, Users, Handshake, CheckSquare, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Contacts", icon: Users, active: false },
  { label: "Deals", icon: Handshake, active: false },
  { label: "Tasks", icon: CheckSquare, active: false },
  { label: "Settings", icon: Settings, active: false },
];

export function AppSidebar() {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-neutral-200 bg-white px-3 py-4 dark:border-neutral-800 dark:bg-neutral-950 sm:flex">
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-neutral-900 text-sm font-bold text-white dark:bg-blue-600">
          C
        </div>
        <span className="font-semibold text-neutral-900 dark:text-neutral-100">CRM</span>
      </div>

      <div className="mb-4 flex items-center gap-2 rounded-md px-2 py-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-sm font-semibold text-white">
          A
        </div>
        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Alex R.
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors",
              item.active
                ? "bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
                : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
