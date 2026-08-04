"use client";
import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Customer } from "@/lib/types";
import { cn } from "@/lib/utils";

type SortBy = "name" | "email" | "lastContact";

function SortHeader({
  col,
  label,
  sortBy,
  sortDir,
  onSort,
}: {
  col: SortBy;
  label: string;
  sortBy: SortBy;
  sortDir: "asc" | "desc";
  onSort: (col: SortBy) => void;
}) {
  const active = sortBy === col;
  return (
    <button
      onClick={() => onSort(col)}
      className="flex items-center gap-1 text-left font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
    >
      {label}
      {active ? (
        sortDir === "asc" ? (
          <ArrowUp className="h-3.5 w-3.5" />
        ) : (
          <ArrowDown className="h-3.5 w-3.5" />
        )
      ) : (
        <ArrowUpDown className="h-3.5 w-3.5 opacity-30" />
      )}
    </button>
  );
}

export function CustomerTable({
  customers,
  isLoading,
  sortBy,
  sortDir,
  onSort,
  onRowClick,
  onEdit,
  onDelete,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: {
  customers: Customer[];
  isLoading: boolean;
  sortBy: SortBy;
  sortDir: "asc" | "desc";
  onSort: (col: SortBy) => void;
  onRowClick: (c: Customer) => void;
  onEdit: (c: Customer) => void;
  onDelete: (c: Customer) => void;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
}) {
  const allSelected = customers.length > 0 && customers.every((c) => selectedIds.has(c.id));

  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-800">
      <table className="w-full text-sm">
        <thead className="bg-neutral-50 dark:bg-neutral-900">
          <tr className="border-b border-neutral-200 dark:border-neutral-800">
            <th className="w-10 px-4 py-3">
              <Checkbox checked={allSelected} onCheckedChange={onToggleSelectAll} aria-label="Select all" />
            </th>
            <th className="px-4 py-3"><SortHeader col="name" label="Name" sortBy={sortBy} sortDir={sortDir} onSort={onSort} /></th>
            <th className="px-4 py-3"><SortHeader col="email" label="Email" sortBy={sortBy} sortDir={sortDir} onSort={onSort} /></th>
            <th className="px-4 py-3 text-left font-medium text-neutral-600 dark:text-neutral-400">
              Phone
            </th>
            <th className="px-4 py-3 text-left font-medium text-neutral-600 dark:text-neutral-400">
              Company
            </th>
            <th className="px-4 py-3 text-left font-medium text-neutral-600 dark:text-neutral-400">
              Status
            </th>
            <th className="px-4 py-3"><SortHeader col="lastContact" label="Last Contact" sortBy={sortBy} sortDir={sortDir} onSort={onSort} /></th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="border-b border-neutral-100 dark:border-neutral-900">
                {Array.from({ length: 8 }).map((__, j) => (
                  <td key={j} className="px-4 py-3">
                    <div className="h-4 w-full animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
                  </td>
                ))}
              </tr>
            ))}

          {!isLoading && customers.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-neutral-400">
                No customers match your filters.
              </td>
            </tr>
          )}

          {!isLoading &&
            customers.map((c) => (
              <tr
                key={c.id}
                onClick={() => onRowClick(c)}
                className={cn(
                  "cursor-pointer border-b border-neutral-100 last:border-0 hover:bg-neutral-50 dark:border-neutral-900 dark:hover:bg-neutral-900",
                  selectedIds.has(c.id) && "bg-blue-50/60 dark:bg-blue-950/30"
                )}
              >
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={selectedIds.has(c.id)}
                    onCheckedChange={() => onToggleSelect(c.id)}
                    aria-label={`Select ${c.name}`}
                  />
                </td>
                <td className="px-4 py-3 font-medium text-neutral-900 dark:text-neutral-100">
                  {c.name}
                </td>
                <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">{c.email}</td>
                <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">{c.phone}</td>
                <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">{c.company}</td>
                <td className="px-4 py-3">
                  <Badge variant={c.status === "Active" ? "success" : "secondary"}>
                    {c.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                  {c.lastContact}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(c);
                      }}
                      className="text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(c);
                      }}
                      className={cn("text-neutral-400 hover:text-red-600")}
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
