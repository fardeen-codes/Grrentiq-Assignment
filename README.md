# Advanced CRM Dashboard

A customer management dashboard built with Next.js App Router, TypeScript, Tailwind CSS,
shadcn/ui-style components, TanStack Query, and dnd-kit.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Data is seeded in-memory (150 mock customers) on the server —
resets whenever the dev server restarts. There's no real database; `src/app/api/*` routes
act as a mock backend with an artificial ~300-400ms delay to exercise real loading states.

## Stack

- **Next.js 15 (App Router)** + **TypeScript**
- **Tailwind CSS v4** for styling, class-based dark mode
- Hand-rolled **shadcn/ui-style** primitives (Button, Input, Dialog, Select, Checkbox,
  Label, Badge, Popover-based multi-select) built on Radix primitives — same pattern shadcn
  generates, just added directly instead of via the CLI (no registry network access in this
  environment)
- **TanStack Query** for all data fetching/caching/mutations (`useQuery`/`useMutation`),
  including optimistic delete
- **dnd-kit** for drag-and-drop reordering of Saved Filters in the filter panel
- **next-themes** for dark/light mode
- **sonner** for toast notifications

## Features implemented

1. **Customer list** — sidebar + topbar layout, table view, responsive, real-time debounced
   search (name/email/company), column sorting (name/email/last contact), pagination with
   10/25/50 page sizes, row checkboxes for bulk selection.
2. **Advanced filters panel** — status checkboxes, **company multi-select dropdown** (chip-
   based, searchable popover), date range (last contact), phone/email partial-match search,
   Clear All, Apply Filters, active-filter count badge, **pre-built filter templates**
   ("Active Customers", "Recent Contacts", "Inactive Leads"), and **Saved Filters** (save
   your current combo with a name, reorder via drag-and-drop, click to apply, delete).
3. **Customer details & management** — click a row to open a detail drawer, Edit/Delete from
   there, Add Customer dialog and Edit dialog share one form component with inline
   validation (required name, email format, phone format), delete confirmation dialog,
   notes field.
4. **TanStack Query** — all reads/writes go through query/mutation hooks in
   `src/hooks/`, with cache invalidation on mutation and optimistic UI for delete.
5. **Validation & feedback** — inline field errors, success/error toasts, buttons disable
   during submission.
6. **Drag & drop** — Saved Filters in the filter panel are reorderable via dnd-kit
   (`@dnd-kit/core` + `@dnd-kit/sortable`), persisted through the mock API.

## Bonus features implemented

- **Bulk actions** — select multiple rows (or "select all" on the page), bulk status update,
  bulk delete, via a toolbar that appears when rows are selected.
- **Export filtered customers as CSV** — pulls every customer matching the current
  search/filters (not just the current page) and downloads a `.csv`.
- **Dark/light mode toggle** — top-right of the header, persisted by `next-themes`.
- **Keyboard shortcut** — `Cmd/Ctrl+K` opens the filters panel.
- **Debounced search** — 300ms debounce on the search input before it hits the API.

Not implemented: drag-and-drop reordering of the customer list itself (chose Saved Filters
reordering instead, per the spec's "OR" options) — table row drag-reorder doesn't combine
well with server-side sorting/pagination, so it was intentionally skipped in favor of a
combination that made sense together.

## Assumptions / design decisions

- No real DB — an in-memory array on the server simulates one, which is enough to prove out
  the full CRUD + filtering + query-param contract a real API would have.
- Company filter list is a fixed set of 8 mock companies rather than derived dynamically,
  to keep the filter UI simple.
- Kept shadcn components minimal/hand-written rather than running the shadcn CLI, since
  this sandbox doesn't have network access to the component registry — same output, just
  authored directly.
- Sidebar nav items (Contacts, Deals, Tasks, Settings) are visual/decorative only — this
  task scopes the Customers/Dashboard screen.
- Bulk status update / bulk delete call the existing single-item PATCH/DELETE endpoints in
  parallel rather than adding dedicated bulk API routes, to keep the mock backend simple.

## Structure

```
src/app/api/customers/           GET (list+filter+sort+paginate), POST (create)
src/app/api/customers/[id]/      PATCH (update), DELETE
src/app/api/saved-filters/       list/create saved filters + reorder endpoint
src/components/ui/               shadcn-style primitives
src/components/customers/        feature components (table, filters, dialogs, drawer, bulk bar)
src/components/app-sidebar.tsx   left nav
src/components/theme-toggle.tsx  dark/light switch
src/hooks/                       TanStack Query hooks
src/lib/                         types, mock data store, api client, csv export, utils
```
