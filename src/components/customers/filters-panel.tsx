"use client";
import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { FilterState, SavedFilter, CustomerStatus, emptyFilters } from "@/lib/types";
import {
  useSavedFilters,
  useCreateSavedFilter,
  useDeleteSavedFilter,
  useReorderSavedFilters,
} from "@/hooks/use-saved-filters";
import { SortableSavedFilter } from "./sortable-saved-filter";
import { MultiSelectDropdown } from "./multi-select-dropdown";

const FILTER_TEMPLATES: { name: string; filters: FilterState }[] = [
  {
    name: "Active Customers",
    filters: { ...emptyFilters, status: ["Active"] },
  },
  {
    name: "Recent Contacts",
    filters: {
      ...emptyFilters,
      dateFrom: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
    },
  },
  {
    name: "Inactive Leads",
    filters: { ...emptyFilters, status: ["Inactive"] },
  },
];

const ALL_COMPANIES = [
  "Acme Corp",
  "Globex",
  "Stark Industries",
  "Innovatech",
  "Initech",
  "Umbrella Inc",
  "Wayne Enterprises",
  "Hooli",
];

export function FiltersPanel({
  open,
  onClose,
  filters,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (f: FilterState) => void;
}) {
  const [draft, setDraft] = useState<FilterState>(filters);
  const [filterName, setFilterName] = useState("");

  const { data: savedFilters = [] } = useSavedFilters();
  const createFilter = useCreateSavedFilter();
  const deleteFilter = useDeleteSavedFilter();
  const reorderFilters = useReorderSavedFilters();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  if (!open) return null;

  function toggleStatus(status: CustomerStatus) {
    setDraft((d) => ({
      ...d,
      status: d.status.includes(status)
        ? d.status.filter((s) => s !== status)
        : [...d.status, status],
    }));
  }

  function handleApply() {
    onChange(draft);
  }

  function handleClearAll() {
    setDraft(emptyFilters);
    onChange(emptyFilters);
  }

  function handleSaveFilter() {
    if (!filterName.trim()) return;
    createFilter.mutate({ name: filterName.trim(), filters: draft });
    setFilterName("");
  }

  function applySavedFilter(f: SavedFilter) {
    setDraft(f.filters);
    onChange(f.filters);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = savedFilters.findIndex((f) => f.id === active.id);
    const newIndex = savedFilters.findIndex((f) => f.id === over.id);
    const reordered = arrayMove(savedFilters, oldIndex, newIndex);
    reorderFilters.mutate(reordered.map((f) => f.id));
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-sm flex-col overflow-y-auto border-l border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-800 dark:bg-neutral-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Filters
          </h2>
          <button onClick={onClose} aria-label="Close filters">
            <X className="h-5 w-5 text-neutral-500" />
          </button>
        </div>

        <Label className="mb-2 block text-sm">Pre-built Templates</Label>
        <div className="mb-5 flex flex-wrap gap-2">
          {FILTER_TEMPLATES.map((t) => (
            <button
              key={t.name}
              onClick={() => {
                setDraft(t.filters);
                onChange(t.filters);
              }}
              className="rounded-full border border-neutral-300 px-3 py-1 text-xs text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900"
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="mb-5 flex items-center justify-between">
          <Label className="text-sm">Status</Label>
          <button
            className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            onClick={handleClearAll}
          >
            Clear All
          </button>
        </div>
        <div className="mb-5 flex flex-col gap-2">
          {(["Active", "Inactive"] as CustomerStatus[]).map((s) => (
            <label key={s} className="flex items-center gap-2 text-sm">
              <Checkbox checked={draft.status.includes(s)} onCheckedChange={() => toggleStatus(s)} />
              {s} Customer{s === "Active" ? "s" : ""}
            </label>
          ))}
        </div>

        <Label className="mb-2 block text-sm">Company</Label>
        <div className="mb-5">
          <MultiSelectDropdown
            options={ALL_COMPANIES}
            selected={draft.companies}
            onChange={(companies) => setDraft((d) => ({ ...d, companies }))}
            placeholder="Select companies..."
          />
        </div>

        <Label className="mb-2 block text-sm">Date Range (Last Contact)</Label>
        <div className="mb-5 flex gap-2">
          <Input
            type="date"
            value={draft.dateFrom ?? ""}
            onChange={(e) => setDraft((d) => ({ ...d, dateFrom: e.target.value || null }))}
          />
          <Input
            type="date"
            value={draft.dateTo ?? ""}
            onChange={(e) => setDraft((d) => ({ ...d, dateTo: e.target.value || null }))}
          />
        </div>

        <Label className="mb-2 block text-sm">Phone Number</Label>
        <Input
          className="mb-5"
          placeholder="e.g. 555"
          value={draft.phone}
          onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
        />

        <Label className="mb-2 block text-sm">Email Contains</Label>
        <Input
          className="mb-5"
          placeholder="e.g. @acme.com"
          value={draft.email}
          onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
        />

        <Button className="mb-6 w-full" onClick={handleApply}>
          Apply Filters
        </Button>

        <div className="mb-2 flex gap-2">
          <Input
            placeholder="Filter name..."
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
          />
          <Button variant="secondary" onClick={handleSaveFilter}>
            Save
          </Button>
        </div>

        <Label className="mb-2 mt-4 block text-sm">Saved Filters</Label>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={savedFilters.map((f) => f.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-1">
              {savedFilters.map((f) => (
                <SortableSavedFilter
                  key={f.id}
                  filter={f}
                  onApply={applySavedFilter}
                  onDelete={(id) => deleteFilter.mutate(id)}
                />
              ))}
              {savedFilters.length === 0 && (
                <p className="text-xs text-neutral-400">No saved filters yet.</p>
              )}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
