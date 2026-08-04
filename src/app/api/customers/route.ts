import { NextRequest, NextResponse } from "next/server";
import { getCustomersStore } from "@/lib/data";
import { Customer, CustomerStatus } from "@/lib/types";
import { randomUUID } from "crypto";

// simulate network latency for realistic loading states
async function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function GET(req: NextRequest) {
  await delay(400);
  const { searchParams } = new URL(req.url);

  const search = (searchParams.get("search") || "").toLowerCase().trim();
  const status = searchParams.getAll("status") as CustomerStatus[];
  const companies = searchParams.getAll("company");
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");
  const phone = (searchParams.get("phone") || "").toLowerCase().trim();
  const email = (searchParams.get("email") || "").toLowerCase().trim();
  const sortBy = searchParams.get("sortBy") || "name";
  const sortDir = searchParams.get("sortDir") || "asc";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);

  let results = [...getCustomersStore()];

  if (search) {
    results = results.filter(
      (c) =>
        c.name.toLowerCase().includes(search) ||
        c.email.toLowerCase().includes(search) ||
        c.company.toLowerCase().includes(search)
    );
  }

  if (status.length > 0) {
    results = results.filter((c) => status.includes(c.status));
  }

  if (companies.length > 0) {
    results = results.filter((c) => companies.includes(c.company));
  }

  if (dateFrom) {
    results = results.filter((c) => c.lastContact >= dateFrom);
  }
  if (dateTo) {
    results = results.filter((c) => c.lastContact <= dateTo);
  }

  if (phone) {
    results = results.filter((c) => c.phone.toLowerCase().includes(phone));
  }

  if (email) {
    results = results.filter((c) => c.email.toLowerCase().includes(email));
  }

  results.sort((a, b) => {
    let cmp = 0;
    if (sortBy === "name") cmp = a.name.localeCompare(b.name);
    else if (sortBy === "email") cmp = a.email.localeCompare(b.email);
    else if (sortBy === "lastContact")
      cmp = a.lastContact.localeCompare(b.lastContact);
    return sortDir === "asc" ? cmp : -cmp;
  });

  const total = results.length;
  const start = (page - 1) * pageSize;
  const paged = results.slice(start, start + pageSize);

  return NextResponse.json({ data: paged, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  await delay(300);
  const body = await req.json();

  if (!body.name || !body.email) {
    return NextResponse.json(
      { error: "Name and email are required" },
      { status: 400 }
    );
  }

  const store = getCustomersStore();
  const newCustomer: Customer = {
    id: `cust_${randomUUID()}`,
    name: body.name,
    email: body.email,
    phone: body.phone || "",
    company: body.company || "",
    status: (body.status as CustomerStatus) || "Active",
    lastContact: body.lastContact || new Date().toISOString().slice(0, 10),
    notes: body.notes || "",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  store.unshift(newCustomer);

  return NextResponse.json(newCustomer, { status: 201 });
}
