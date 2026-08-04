import { Customer, SavedFilter } from "./types";

const FIRST_NAMES = [
  "Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah",
  "Ian", "Julia", "Kevin", "Laura", "Mike", "Nina", "Oscar", "Priya",
  "Quentin", "Rosa", "Sam", "Tara",
];
const LAST_NAMES = [
  "Green", "Ross", "Davis", "Baves", "Smith", "Johnson", "Lee", "Patel",
  "Kim", "Garcia", "Chen", "Brown", "Wilson", "Clark", "Hall", "Young",
];
const COMPANIES = [
  "Acme Corp", "Globex", "Stark Industries", "Innovatech", "Initech",
  "Umbrella Inc", "Wayne Enterprises", "Hooli",
];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function generateCustomers(count: number): Customer[] {
  const rand = seededRandom(42);
  const customers: Customer[] = [];
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const name = `${first} ${last}`;
    const company = COMPANIES[Math.floor(rand() * COMPANIES.length)];
    const status = rand() > 0.35 ? "Active" : "Inactive";
    const daysAgo = Math.floor(rand() * 400);
    const lastContact = new Date(Date.now() - daysAgo * 86400000)
      .toISOString()
      .slice(0, 10);
    const createdDaysAgo = daysAgo + Math.floor(rand() * 300);
    const createdAt = new Date(Date.now() - createdDaysAgo * 86400000)
      .toISOString()
      .slice(0, 10);
    customers.push({
      id: `cust_${i + 1}`,
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@${company
        .toLowerCase()
        .replace(/\s+/g, "")}.com`,
      phone: `+1 (${String(200 + Math.floor(rand() * 700)).slice(0, 3)}) ${String(
        100 + Math.floor(rand() * 900)
      )}-${String(1000 + Math.floor(rand() * 9000)).slice(0, 4)}`,
      company,
      status,
      lastContact,
      notes: "",
      createdAt,
    });
  }
  return customers;
}

// Global in-memory store (persists for the life of the server process)
declare global {
  var __customers: Customer[] | undefined;
  var __savedFilters: SavedFilter[] | undefined;
}

export function getCustomersStore(): Customer[] {
  if (!global.__customers) {
    global.__customers = generateCustomers(150);
  }
  return global.__customers;
}

export function getSavedFiltersStore(): SavedFilter[] {
  if (!global.__savedFilters) {
    global.__savedFilters = [
      {
        id: "sf_1",
        name: "Active Customers",
        order: 0,
        filters: {
          status: ["Active"],
          companies: [],
          dateFrom: null,
          dateTo: null,
          phone: "",
          email: "",
        },
      },
      {
        id: "sf_2",
        name: "Inactive Leads",
        order: 1,
        filters: {
          status: ["Inactive"],
          companies: [],
          dateFrom: null,
          dateTo: null,
          phone: "",
          email: "",
        },
      },
    ];
  }
  return global.__savedFilters;
}

export function getAllCompanies(): string[] {
  return COMPANIES;
}
