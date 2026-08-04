"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Star, X } from "lucide-react";
import { SavedFilter } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SortableSavedFilter({
  filter,
  onApply,
  onDelete,
}: {
  filter: SavedFilter;
  onApply: (f: SavedFilter) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: filter.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-sm hover:border-neutral-200 hover:bg-neutral-50 dark:hover:border-neutral-800 dark:hover:bg-neutral-900",
        isDragging && "opacity-50"
      )}
    >
      <button
        className="cursor-grab touch-none text-neutral-400 hover:text-neutral-600"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button
        onClick={() => onApply(filter)}
        className="flex flex-1 items-center gap-1.5 text-left text-neutral-700 dark:text-neutral-300"
      >
        <Star className="h-3 w-3 text-amber-400" />
        {filter.name}
      </button>
      <button
        onClick={() => onDelete(filter.id)}
        className="opacity-0 text-neutral-400 hover:text-red-500 group-hover:opacity-100"
        aria-label="Delete filter"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
