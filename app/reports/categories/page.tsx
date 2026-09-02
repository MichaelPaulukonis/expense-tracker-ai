"use client";

import { useMemo } from "react";
import { useExpenses } from "@/context/ExpenseContext";
import { Category } from "@/types/expense";
import { formatCurrency, CATEGORY_BG, CATEGORY_COLORS } from "@/lib/utils";

interface CategoryTotal {
  category: Category;
  total: number;
  count: number;
  percent: number;
}

export default function TopCategoriesPage() {
  const { expenses, isLoading } = useExpenses();

  const categoryTotals = useMemo<CategoryTotal[]>(() => {
    const totals = new Map<Category, { total: number; count: number }>();

    for (const expense of expenses) {
      const entry = totals.get(expense.category) ?? { total: 0, count: 0 };
      entry.total += expense.amount;
      entry.count += 1;
      totals.set(expense.category, entry);
    }

    const overallTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

    return Array.from(totals.entries())
      .map(([category, { total, count }]) => ({
        category,
        total,
        count,
        percent: overallTotal > 0 ? (total / overallTotal) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [expenses]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Top Expense Categories
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Spending breakdown by category
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {categoryTotals.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">No expenses yet.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3 text-right">Total</th>
                <th className="px-6 py-3 text-right">Expenses</th>
                <th className="px-6 py-3 text-right">% of Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categoryTotals.map(({ category, total, count, percent }) => (
                <tr key={category}>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-2 text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_BG[category]}`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: CATEGORY_COLORS[category] }}
                      />
                      {category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                    {formatCurrency(total)}
                  </td>
                  <td className="px-6 py-4 text-right text-sm text-gray-500">
                    {count}
                  </td>
                  <td className="px-6 py-4 text-right text-sm text-gray-500">
                    {percent.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
