# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build (also runs TypeScript check)
npm run lint     # ESLint
npm run start    # Serve production build
```

## Architecture

Next.js 16 App Router app with TypeScript, Tailwind CSS v3, Recharts, and Lucide icons. All data persists in browser `localStorage`.

**State management** — `context/ExpenseContext.tsx` is the single source of truth. It initializes from localStorage on mount (seeding 45 demo expenses if empty) and keeps localStorage in sync on every mutation. All pages/components consume it via `useExpenses()`.

**Data flow:**
1. `lib/storage.ts` — raw localStorage read/write
2. `lib/seedData.ts` — generates demo expenses on first load
3. `context/ExpenseContext.tsx` — React context wrapping the app via `app/layout.tsx`
4. Pages/components call `addExpense`, `updateExpense`, `deleteExpense` from the context

**Pages:**
- `/` — Dashboard: summary cards + donut/bar charts + 5 most recent expenses
- `/expenses` — Filterable/sortable list with pagination (10/page) and CSV export
- `/expenses/new` — Add expense form
- `/expenses/[id]/edit` — Edit form; fetches expense by `params.id` from context

**Key files:**
- `types/expense.ts` — `Expense`, `ExpenseFormData`, `ExpenseFilters`, `CATEGORIES` const
- `lib/utils.ts` — `formatCurrency`, `formatDate`, `CATEGORY_COLORS`, `CATEGORY_BG` (Tailwind classes)
- `lib/exportUtils.ts` — CSV generation and download trigger

**Component responsibilities:**
- `ExpenseForm` — controlled form with inline validation; used by both new and edit pages
- `ExpenseList` — paginated list with edit/delete; owns the delete confirmation modal state
- `ExpenseFilters` — search + category + date range + sort controls
- `SpendingChart` — Recharts donut (by category) and bar chart (6-month trend); must be `"use client"`
- `SummaryCards` — 4 stat cards computed from expense array

## Conventions

- All components that use browser APIs, hooks, or router must have `"use client"` at the top.
- Expenses are always kept sorted by `date` descending in context state.
- Dates are stored as `YYYY-MM-DD` strings; `createdAt` is an ISO timestamp.
- Category badge colors live in `CATEGORY_BG` (Tailwind classes) and `CATEGORY_COLORS` (hex, for Recharts).
