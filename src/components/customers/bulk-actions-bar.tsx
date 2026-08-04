"use client";
import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomerStatus } from "@/lib/types";

export function BulkActionsBar({
  count,
  onClear,
  onBulkStatus,
  onBulkDelete,
  isBusy,
}: {
  count: number;
  onClear: () => void;
  onBulkStatus: (status: CustomerStatus) => void;
  onBulkDelete: () => void;
  isBusy: boolean;
}) {
  if (count === 0) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 dark:border-neutral-800 dark:bg-neutral-900">
      <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
        {count} selected
      </span>
      <Select onValueChange={(v) => onBulkStatus(v as CustomerStatus)}>
        <SelectTrigger className="h-8 w-40">
          <SelectValue placeholder="Set status..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Active">Mark Active</SelectItem>
          <SelectItem value="Inactive">Mark Inactive</SelectItem>
        </SelectContent>
      </Select>
      <Button size="sm" variant="destructive" onClick={onBulkDelete} disabled={isBusy}>
        <Trash2 className="h-3.5 w-3.5" />
        Delete selected
      </Button>
      <Button size="sm" variant="ghost" onClick={onClear} className="ml-auto">
        <X className="h-3.5 w-3.5" />
        Clear
      </Button>
    </div>
  );
}
