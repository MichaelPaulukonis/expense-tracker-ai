"use client";

import { useState, useMemo } from "react";
import { useExpenses } from "@/context/ExpenseContext";
import ExpenseFilters from "@/components/ExpenseFilters";
import ExpenseList from "@/components/ExpenseList";
import { ExpenseFilters as IExpenseFilters } from "@/types/expense";
import { exportToCSV } from "@/lib/exportUtils";
import { Download } from "lucide-react";

const DEFAULT_FILTERS: IExpenseFilters = {
  search: "",
  category: "All",
  startDate: "",
  endDate: "",
  sortBy: "date-desc",
};

export default function ExpensesPage() {
  const { expenses, isLoading } = useExpenses();
  const [filters, setFilters] = useState<IExpenseFilters>(DEFAULT_FILTERS);

  const filtered = useMemo(() => {
    let result = [...expenses];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter((e) =>
        e.description.toLowerCase().includes(q)
      );
    }

    if (filters.category !== "All") {
      result = result.filter((e) => e.category === filters.category);
    }

    if (filters.startDate) {
      result = result.filter((e) => e.date >= filters.startDate);
    }

    if (filters.endDate) {
      result = result.filter((e) => e.date <= filters.endDate);
    }

    result.sort((a, b) => {
      switch (filters.sortBy) {
        case "date-asc":
          return a.date.localeCompare(b.date);
        case "date-desc":
          return b.date.localeCompare(a.date);
        case "amount-asc":
          return a.amount - b.amount;
        case "amount-desc":
          return b.amount - a.amount;
        default:
          return 0;
      }
    });

    return result;
  }, [expenses, filters]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-500 text-sm mt-1">
            {filtered.length} expense{filtered.length !== 1 ? "s" : ""}
            {filtered.length !== expenses.length && ` of ${expenses.length}`}
          </p>
        </div>
        <button
          onClick={() => exportToCSV(filtered)}
          disabled={filtered.length === 0}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors disabled:opacity-50"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <ExpenseFilters filters={filters} onChange={setFilters} />
      <ExpenseList expenses={filtered} />
    </div>
  );
}
