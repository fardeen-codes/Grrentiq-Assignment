import { NextRequest, NextResponse } from "next/server";
import { getCustomersStore } from "@/lib/data";

async function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await delay(300);
  const { id } = await params;
  const body = await req.json();
  const store = getCustomersStore();
  const idx = store.findIndex((c) => c.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  store[idx] = { ...store[idx], ...body };
  return NextResponse.json(store[idx]);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await delay(300);
  const { id } = await params;
  const store = getCustomersStore();
  const idx = store.findIndex((c) => c.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  const [deleted] = store.splice(idx, 1);
  return NextResponse.json(deleted);
}
