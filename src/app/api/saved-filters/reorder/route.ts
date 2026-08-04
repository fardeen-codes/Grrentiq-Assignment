import { NextRequest, NextResponse } from "next/server";
import { getSavedFiltersStore } from "@/lib/data";

// body: { orderedIds: string[] }
export async function POST(req: NextRequest) {
  const { orderedIds } = await req.json();
  const store = getSavedFiltersStore();
  orderedIds.forEach((id: string, index: number) => {
    const filter = store.find((f) => f.id === id);
    if (filter) filter.order = index;
  });
  return NextResponse.json(store.sort((a, b) => a.order - b.order));
}
