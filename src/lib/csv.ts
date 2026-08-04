import { Customer } from "./types";

export function customersToCsv(customers: Customer[]): string {
  const headers = [
    "Name",
    "Email",
    "Phone",
    "Company",
    "Status",
    "Last Contact",
    "Notes",
  ];
  const escape = (val: string) => `"${(val || "").replace(/"/g, '""')}"`;
  const rows = customers.map((c) =>
    [c.name, c.email, c.phone, c.company, c.status, c.lastContact, c.notes]
      .map(escape)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export function downloadCsv(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
