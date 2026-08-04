import { NextRequest, NextResponse } from "next/server";
import { getSavedFiltersStore } from "@/lib/data";
import { randomUUID } from "crypto";

export async function GET() {
  const store = getSavedFiltersStore().sort((a, b) => a.order - b.order);
  return NextResponse.json(store);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const store = getSavedFiltersStore();
  const newFilter = {
    id: `sf_${randomUUID()}`,
    name: body.name,
    order: store.length,
    filters: body.filters,
  };
  store.push(newFilter);
  return NextResponse.json(newFilter, { status: 201 });
}
