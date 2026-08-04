"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, Plus, Bell, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCustomers, useBulkUpdateStatus, useBulkDelete } from "@/hooks/use-customers";
import { useDebounce } from "@/hooks/use-debounce";
import { CustomersQuery, Customer, FilterState, emptyFilters, CustomerStatus } from "@/lib/types";
import { fetchAllFilteredCustomers } from "@/lib/api";
import { customersToCsv, downloadCsv } from "@/lib/csv";
import { CustomerTable } from "@/components/customers/customer-table";
import { Pagination } from "@/components/customers/pagination";
import { StatsCards } from "@/components/customers/stats-cards";
import { FiltersPanel } from "@/components/customers/filters-panel";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { CustomerDrawer } from "@/components/customers/customer-drawer";
import { DeleteConfirmDialog } from "@/components/customers/delete-confirm-dialog";
import { BulkActionsBar } from "@/components/customers/bulk-actions-bar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { toast } from "sonner";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [sortBy, setSortBy] = useState<"name" | "email" | "lastContact">("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [exporting, setExporting] = useState(false);

  const query: CustomersQuery = useMemo(
    () => ({
      search: debouncedSearch,
      filters,
      sortBy,
      sortDir,
      page,
      pageSize,
    }),
    [debouncedSearch, filters, sortBy, sortDir, page, pageSize]
  );

  const { data, isLoading, isFetching } = useCustomers(query);
  const bulkUpdateStatus = useBulkUpdateStatus();
  const bulkDelete = useBulkDelete();

  // Cmd+K / Ctrl+K opens the filters panel
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFiltersOpen(true);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const activeFilterCount =
    filters.status.length +
    filters.companies.length +
    (filters.dateFrom ? 1 : 0) +
    (filters.dateTo ? 1 : 0) +
    (filters.phone ? 1 : 0) +
    (filters.email ? 1 : 0);

  function handleSort(col: "name" | "email" | "lastContact") {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
  }

  const customers = data?.data ?? [];
  const total = data?.total ?? 0;
  const activeCount = customers.filter((c) => c.status === "Active").length;
  const inactiveCount = customers.filter((c) => c.status === "Inactive").length;

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    setSelectedIds((prev) => {
      const allOnPageSelected = customers.every((c) => prev.has(c.id));
      const next = new Set(prev);
      if (allOnPageSelected) {
        customers.forEach((c) => next.delete(c.id));
      } else {
        customers.forEach((c) => next.add(c.id));
      }
      return next;
    });
  }

  async function handleBulkStatus(status: CustomerStatus) {
    await bulkUpdateStatus.mutateAsync({ ids: Array.from(selectedIds), status });
    setSelectedIds(new Set());
  }

  async function handleBulkDelete() {
    await bulkDelete.mutateAsync(Array.from(selectedIds));
    setSelectedIds(new Set());
  }

  async function handleExportCsv() {
    setExporting(true);
    try {
      const all = await fetchAllFilteredCustomers(query);
      downloadCsv(`customers-${new Date().toISOString().slice(0, 10)}.csv`, customersToCsv(all));
      toast.success(`Exported ${all.length} customers`);
    } catch {
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <AppSidebar />

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-white px-6 py-3 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              className="pl-9"
              placeholder="Search CRM..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white dark:bg-blue-600">
              M
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-6 py-6">
          <div className="mb-1 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
                Customer Dashboard
              </h1>
              <p className="text-sm text-neutral-500">
                Manage and track your customer relationships
              </p>
            </div>
          </div>

          <div className="h-4" />
          <StatsCards total={total} active={activeCount} inactive={inactiveCount} />

          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <Input
                className="pl-9"
                placeholder="Search by name, email, or company..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleExportCsv} disabled={exporting}>
                <Download className="h-4 w-4" />
                {exporting ? "Exporting..." : "Export CSV"}
              </Button>
              <Button variant="outline" onClick={() => setFiltersOpen(true)} className="relative">
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                <kbd className="ml-1 hidden rounded border border-neutral-300 px-1 text-[10px] text-neutral-400 sm:inline dark:border-neutral-700">
                  ⌘K
                </kbd>
                {activeFilterCount > 0 && (
                  <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900 text-xs text-white dark:bg-blue-600">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            </div>
          </div>

          <BulkActionsBar
            count={selectedIds.size}
            onClear={() => setSelectedIds(new Set())}
            onBulkStatus={handleBulkStatus}
            onBulkDelete={handleBulkDelete}
            isBusy={bulkUpdateStatus.isPending || bulkDelete.isPending}
          />

          <CustomerTable
            customers={customers}
            isLoading={isLoading || (isFetching && customers.length === 0)}
            sortBy={sortBy}
            sortDir={sortDir}
            onSort={handleSort}
            onRowClick={setViewCustomer}
            onEdit={setEditCustomer}
            onDelete={setDeleteTarget}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
          />

          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
            onPageSizeChange={(s) => {
              setPageSize(s);
              setPage(1);
            }}
          />
        </main>
      </div>

      <FiltersPanel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onChange={(f) => {
          setFilters(f);
          setPage(1);
        }}
      />

      <CustomerFormDialog open={addOpen} onClose={() => setAddOpen(false)} />

      <CustomerFormDialog
        open={!!editCustomer}
        onClose={() => setEditCustomer(null)}
        customer={editCustomer}
      />

      <CustomerDrawer
        customer={viewCustomer}
        onClose={() => setViewCustomer(null)}
        onEdit={(c) => {
          setViewCustomer(null);
          setEditCustomer(c);
        }}
        onDelete={(c) => {
          setViewCustomer(null);
          setDeleteTarget(c);
        }}
      />

      <DeleteConfirmDialog customer={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
