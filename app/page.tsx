"use client";

import { useState } from "react";
import Link from "next/link";
import { useExpenses } from "@/context/ExpenseContext";
import SummaryCards from "@/components/SummaryCards";
import SpendingChart from "@/components/SpendingChart";
import ExportHub from "@/components/ExportHub";
import { formatCurrency, formatDate, CATEGORY_BG } from "@/lib/utils";
import { ArrowRight, PlusCircle, Zap } from "lucide-react";

export default function Dashboard() {
  const { expenses, isLoading } = useExpenses();
  const [showHub, setShowHub] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const recent = expenses.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Your spending overview</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHub(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all text-sm font-medium shadow-sm"
          >
            <Zap size={15} />
            Export &amp; Share
          </button>
          <Link
            href="/expenses/new"
            className="flex items-center gap-2 bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium shadow-sm"
          >
            <PlusCircle size={16} />
            Add Expense
          </Link>
        </div>
      </div>

      <SummaryCards expenses={expenses} />
      <SpendingChart expenses={expenses} />

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">
            Recent Expenses
          </h3>
          <Link
            href="/expenses"
            className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 mb-3">
              No expenses yet. Start tracking!
            </p>
            <Link
              href="/expenses/new"
              className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
            >
              <PlusCircle size={16} />
              Add your first expense
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recent.map((expense) => (
              <div key={expense.id} className="flex items-center gap-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_BG[expense.category]}`}
                    >
                      {expense.category}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDate(expense.date)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 truncate">
                    {expense.description}
                  </p>
                </div>
                <span className="text-sm font-semibold text-gray-900 shrink-0">
                  {formatCurrency(expense.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {showHub && (
        <ExportHub expenses={expenses} onClose={() => setShowHub(false)} />
      )}
    </div>
  );
}
