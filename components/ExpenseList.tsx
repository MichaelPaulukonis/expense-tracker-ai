"use client";

import { useState } from "react";
import Link from "next/link";
import { Expense } from "@/types/expense";
import { formatCurrency, formatDate, CATEGORY_BG } from "@/lib/utils";
import { useExpenses } from "@/context/ExpenseContext";
import DeleteConfirmModal from "./DeleteConfirmModal";
import { Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 10;

export default function ExpenseList({ expenses }: { expenses: Expense[] }) {
  const { deleteExpense } = useExpenses();
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(expenses.length / PAGE_SIZE);
  const paginated = expenses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function confirmDelete() {
    if (deleteTarget) {
      deleteExpense(deleteTarget.id);
      setDeleteTarget(null);
    }
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
        <p className="text-gray-400 text-lg">No expenses found</p>
        <p className="text-gray-400 text-sm mt-1">
          Try adjusting your filters or add a new expense
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {paginated.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_BG[expense.category]}`}
                  >
                    {expense.category}
                  </span>
                  <span className="text-sm text-gray-400">
                    {formatDate(expense.date)}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 truncate">
                  {expense.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-base font-bold text-gray-900">
                  {formatCurrency(expense.amount)}
                </span>
                <Link
                  href={`/expenses/${expense.id}/edit`}
                  className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Pencil size={16} />
                </Link>
                <button
                  onClick={() => setDeleteTarget(expense)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">
              {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, expenses.length)} of{" "}
              {expenses.length}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      <DeleteConfirmModal
        isOpen={deleteTarget !== null}
        description={deleteTarget?.description ?? ""}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
