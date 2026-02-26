"use client";

import { CATEGORIES } from "@/types/expense";
import type { ExpenseFilters } from "@/types/expense";
import { Search, X } from "lucide-react";

interface ExpenseFiltersProps {
  filters: ExpenseFilters;
  onChange: (filters: ExpenseFilters) => void;
}

export default function ExpenseFilters({
  filters,
  onChange,
}: ExpenseFiltersProps) {
  function update(partial: Partial<ExpenseFilters>) {
    onChange({ ...filters, ...partial });
  }

  function reset() {
    onChange({
      search: "",
      category: "All",
      startDate: "",
      endDate: "",
      sortBy: "date-desc",
    });
  }

  const hasActiveFilters =
    filters.search ||
    filters.category !== "All" ||
    filters.startDate ||
    filters.endDate;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={16}
          />
          <input
            type="text"
            placeholder="Search expenses..."
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={filters.category}
          onChange={(e) =>
            update({ category: e.target.value as ExpenseFilters["category"] })
          }
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => update({ startDate: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          title="From date"
        />

        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => update({ endDate: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          title="To date"
        />

        <select
          value={filters.sortBy}
          onChange={(e) =>
            update({ sortBy: e.target.value as ExpenseFilters["sortBy"] })
          }
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Amount (High–Low)</option>
          <option value="amount-asc">Amount (Low–High)</option>
        </select>

        {hasActiveFilters && (
          <button
            onClick={reset}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
