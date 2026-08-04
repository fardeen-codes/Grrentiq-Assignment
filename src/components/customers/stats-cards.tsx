"use client";
import { Users, Rocket, Phone, ArrowUp, ArrowDown } from "lucide-react";

export function StatsCards({
  total,
  active,
  inactive,
}: {
  total: number;
  active: number;
  inactive: number;
}) {
  const cards = [
    {
      label: "Total Customers",
      value: total,
      icon: Users,
      iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
      trend: "+3.2%",
      trendUp: true,
    },
    {
      label: "Active Leads",
      value: active,
      icon: Rocket,
      iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
      trend: "+5.8%",
      trendUp: true,
    },
    {
      label: "Inactive / Needs Follow-up",
      value: inactive,
      icon: Phone,
      iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400",
      trend: "-1.5%",
      trendUp: false,
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
        >
          <div className="mb-3 flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${c.iconBg}`}>
              <c.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              {c.value.toLocaleString()}
            </p>
          </div>
          <p className="text-sm text-neutral-500">{c.label}</p>
          <p
            className={`mt-1 flex items-center gap-1 text-xs font-medium ${
              c.trendUp ? "text-green-600 dark:text-green-400" : "text-red-500"
            }`}
          >
            {c.trendUp ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            {c.trend} this week
          </p>
        </div>
      ))}
    </div>
  );
}
