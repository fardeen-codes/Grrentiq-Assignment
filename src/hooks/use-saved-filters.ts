"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSavedFilter,
  deleteSavedFilter,
  fetchSavedFilters,
  reorderSavedFilters,
} from "@/lib/api";
import { FilterState } from "@/lib/types";
import { toast } from "sonner";

export function useSavedFilters() {
  return useQuery({
    queryKey: ["saved-filters"],
    queryFn: fetchSavedFilters,
  });
}

export function useCreateSavedFilter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, filters }: { name: string; filters: FilterState }) =>
      createSavedFilter(name, filters),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-filters"] });
      toast.success("Filter saved");
    },
  });
}

export function useDeleteSavedFilter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSavedFilter(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved-filters"] }),
  });
}

export function useReorderSavedFilters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) => reorderSavedFilters(orderedIds),
    onMutate: async (orderedIds: string[]) => {
      await qc.cancelQueries({ queryKey: ["saved-filters"] });
      const previous = qc.getQueryData(["saved-filters"]);
      qc.setQueryData(["saved-filters"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return orderedIds
          .map((id) => old.find((f: { id: string }) => f.id === id))
          .filter(Boolean);
      });
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(["saved-filters"], ctx.previous);
      toast.error("Failed to reorder filters");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["saved-filters"] }),
  });
}
