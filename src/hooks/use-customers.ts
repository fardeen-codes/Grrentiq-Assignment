"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCustomer,
  deleteCustomer,
  fetchCustomers,
  updateCustomer,
} from "@/lib/api";
import { Customer, CustomersQuery, CustomerStatus } from "@/lib/types";
import { toast } from "sonner";

export function useCustomers(query: CustomersQuery) {
  return useQuery({
    queryKey: ["customers", query],
    queryFn: () => fetchCustomers(query),
    placeholderData: (prev) => prev,
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Customer>) => createCustomer(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer added successfully");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to add customer"),
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Customer> }) =>
      updateCustomer(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer updated");
    },
    onError: () => toast.error("Failed to update customer"),
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCustomer(id),
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: ["customers"] });
      const previous = qc.getQueriesData({ queryKey: ["customers"] });
      qc.setQueriesData({ queryKey: ["customers"] }, (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        const typed = old as { data: Customer[]; total: number };
        return {
          ...typed,
          data: typed.data.filter((c) => c.id !== id),
          total: typed.total - 1,
        };
      });
      return { previous };
    },
    onError: (_err, _id, context) => {
      context?.previous.forEach(([key, data]) => {
        qc.setQueryData(key, data);
      });
      toast.error("Failed to delete customer");
    },
    onSuccess: () => toast.success("Customer deleted"),
    onSettled: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useBulkUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: CustomerStatus }) => {
      await Promise.all(ids.map((id) => updateCustomer(id, { status })));
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      toast.success(`Updated ${vars.ids.length} customer(s) to ${vars.status}`);
    },
    onError: () => toast.error("Bulk status update failed"),
  });
}

export function useBulkDelete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => deleteCustomer(id)));
    },
    onSuccess: (_data, ids) => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      toast.success(`Deleted ${ids.length} customer(s)`);
    },
    onError: () => toast.error("Bulk delete failed"),
  });
}
