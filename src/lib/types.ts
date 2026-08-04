export type CustomerStatus = "Active" | "Inactive";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  lastContact: string; // ISO date
  notes: string;
  createdAt: string; // ISO date
}

export interface SavedFilter {
  id: string;
  name: string;
  order: number;
  filters: FilterState;
}

export interface FilterState {
  status: CustomerStatus[];
  companies: string[];
  dateFrom: string | null;
  dateTo: string | null;
  phone: string;
  email: string;
}

export const emptyFilters: FilterState = {
  status: [],
  companies: [],
  dateFrom: null,
  dateTo: null,
  phone: "",
  email: "",
};

export interface CustomersQuery {
  search: string;
  filters: FilterState;
  sortBy: "name" | "email" | "lastContact";
  sortDir: "asc" | "desc";
  page: number;
  pageSize: number;
}

export interface CustomersResponse {
  data: Customer[];
  total: number;
  page: number;
  pageSize: number;
}
