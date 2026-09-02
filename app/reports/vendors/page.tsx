"use client";

import { useMemo } from "react";
import { useExpenses } from "@/context/ExpenseContext";
import { formatCurrency } from "@/lib/utils";
import { Store } from "lucide-react";

const TOP_N = 10;

interface VendorSummary {
  name: string;
  total: number;
  count: number;
}

export default function TopVendorsPage() {
  const { expenses, isLoading } = useExpenses();

  const { topVendors, otherCount } = useMemo(() => {
    const totals = new Map<string, VendorSummary>();

    for (const expense of expenses) {
      const key = expense.description;
      const existing = totals.get(key);
      if (existing) {
        existing.total += expense.amount;
        existing.count += 1;
      } else {
        totals.set(key, { name: key, total: expense.amount, count: 1 });
      }
    }

    const sorted = Array.from(totals.values()).sort(
      (a, b) => b.total - a.total
    );

    return {
      topVendors: sorted.slice(0, TOP_N),
      otherCount: Math.max(0, sorted.length - TOP_N),
    };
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
        <h1 className="text-2xl font-bold text-gray-900">Top Vendors</h1>
        <p className="text-gray-500 text-sm mt-1">
          Vendors are grouped by expense description, ranked by total spend
        </p>
      </div>

      {topVendors.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <p className="text-gray-400 text-lg">No expenses found</p>
          <p className="text-gray-400 text-sm mt-1">
            Add some expenses to see your top vendors
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100">
            {topVendors.map((vendor, index) => (
              <div
                key={vendor.name}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-50 text-gray-500 text-sm font-semibold shrink-0">
                  {index + 1}
                </div>

                <div className="flex-1 min-w-0 flex items-center gap-2">
                  <Store size={16} className="text-gray-400 shrink-0" />
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {vendor.name}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-sm text-gray-500">
                    {vendor.count} expense{vendor.count !== 1 ? "s" : ""}
                  </span>
                  <span className="text-base font-bold text-gray-900 w-24 text-right">
                    {formatCurrency(vendor.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {otherCount > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 text-sm text-gray-500 bg-gray-50">
              +{otherCount} other vendor{otherCount !== 1 ? "s" : ""} not
              shown
            </div>
          )}
        </div>
      )}
    </div>
  );
}
