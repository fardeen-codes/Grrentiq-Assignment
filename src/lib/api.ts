import {
  Customer,
  CustomersResponse,
  CustomersQuery,
  SavedFilter,
  FilterState,
} from "./types";

export function buildQueryString(q: CustomersQuery): string {
  const params = new URLSearchParams();
  if (q.search) params.set("search", q.search);
  q.filters.status.forEach((s) => params.append("status", s));
  q.filters.companies.forEach((c) => params.append("company", c));
  if (q.filters.dateFrom) params.set("dateFrom", q.filters.dateFrom);
  if (q.filters.dateTo) params.set("dateTo", q.filters.dateTo);
  if (q.filters.phone) params.set("phone", q.filters.phone);
  if (q.filters.email) params.set("email", q.filters.email);
  params.set("sortBy", q.sortBy);
  params.set("sortDir", q.sortDir);
  params.set("page", String(q.page));
  params.set("pageSize", String(q.pageSize));
  return params.toString();
}

export async function fetchCustomers(
  q: CustomersQuery
): Promise<CustomersResponse> {
  const res = await fetch(`/api/customers?${buildQueryString(q)}`);
  if (!res.ok) throw new Error("Failed to fetch customers");
  return res.json();
}

export async function createCustomer(
  payload: Partial<Customer>
): Promise<Customer> {
  const res = await fetch("/api/customers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to create");
  return res.json();
}

export async function updateCustomer(
  id: string,
  payload: Partial<Customer>
): Promise<Customer> {
  const res = await fetch(`/api/customers/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update customer");
  return res.json();
}

export async function deleteCustomer(id: string): Promise<Customer> {
  const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete customer");
  return res.json();
}

export async function fetchSavedFilters(): Promise<SavedFilter[]> {
  const res = await fetch("/api/saved-filters");
  if (!res.ok) throw new Error("Failed to fetch saved filters");
  return res.json();
}

export async function createSavedFilter(
  name: string,
  filters: FilterState
): Promise<SavedFilter> {
  const res = await fetch("/api/saved-filters", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, filters }),
  });
  if (!res.ok) throw new Error("Failed to save filter");
  return res.json();
}

export async function deleteSavedFilter(id: string): Promise<void> {
  await fetch(`/api/saved-filters/${id}`, { method: "DELETE" });
}

export async function fetchAllFilteredCustomers(
  q: CustomersQuery
): Promise<Customer[]> {
  // pull every page matching the current search/filters (ignore pagination) for CSV export
  const fullQuery: CustomersQuery = { ...q, page: 1, pageSize: 1000 };
  const res = await fetchCustomers(fullQuery);
  return res.data;
}

export async function reorderSavedFilters(
  orderedIds: string[]
): Promise<SavedFilter[]> {
  const res = await fetch("/api/saved-filters/reorder", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderedIds }),
  });
  if (!res.ok) throw new Error("Failed to reorder filters");
  return res.json();
}
