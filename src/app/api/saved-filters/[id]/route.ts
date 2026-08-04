import { NextRequest, NextResponse } from "next/server";
import { getSavedFiltersStore } from "@/lib/data";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const store = getSavedFiltersStore();
  const idx = store.findIndex((f) => f.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const [deleted] = store.splice(idx, 1);
  return NextResponse.json(deleted);
}
