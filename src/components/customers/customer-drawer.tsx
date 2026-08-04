"use client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Customer } from "@/lib/types";

export function CustomerDrawer({
  customer,
  onClose,
  onEdit,
  onDelete,
}: {
  customer: Customer | null;
  onClose: () => void;
  onEdit: (c: Customer) => void;
  onDelete: (c: Customer) => void;
}) {
  return (
    <Dialog open={!!customer} onOpenChange={(o) => !o && onClose()}>
      <DialogContent side="right">
        {customer && (
          <div>
            <div className="mb-6 flex items-start justify-between pr-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-900 text-lg font-semibold text-white dark:bg-blue-600">
                  {customer.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                    {customer.name}
                  </h2>
                  <p className="text-sm text-neutral-500">{customer.company}</p>
                </div>
              </div>
            </div>

            <div className="mb-4 flex gap-2">
              <Button size="sm" onClick={() => onEdit(customer)}>
                Edit Customer
              </Button>
              <Button size="sm" variant="destructive" onClick={() => onDelete(customer)}>
                Delete
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-neutral-200 py-4 dark:border-neutral-800">
              <div>
                <p className="text-xs uppercase text-neutral-400">Email</p>
                <p className="text-sm text-neutral-800 dark:text-neutral-200">{customer.email}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-neutral-400">Phone</p>
                <p className="text-sm text-neutral-800 dark:text-neutral-200">
                  {customer.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-neutral-400">Status</p>
                <Badge variant={customer.status === "Active" ? "success" : "secondary"}>
                  {customer.status}
                </Badge>
              </div>
              <div>
                <p className="text-xs uppercase text-neutral-400">Last Contact</p>
                <p className="text-sm text-neutral-800 dark:text-neutral-200">
                  {customer.lastContact}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-neutral-400">Created</p>
                <p className="text-sm text-neutral-800 dark:text-neutral-200">
                  {customer.createdAt}
                </p>
              </div>
            </div>

            <div className="border-t border-neutral-200 py-4 dark:border-neutral-800">
              <p className="mb-2 text-xs uppercase text-neutral-400">Notes</p>
              <p className="whitespace-pre-wrap rounded-md bg-neutral-50 p-3 text-sm text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                {customer.notes || "No notes yet."}
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
