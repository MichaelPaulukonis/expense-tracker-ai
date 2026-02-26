"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useExpenses } from "@/context/ExpenseContext";
import ExpenseForm from "@/components/ExpenseForm";
import { Expense } from "@/types/expense";
import Link from "next/link";

export default function EditExpensePage() {
  const params = useParams();
  const { expenses, isLoading } = useExpenses();
  // undefined = not yet searched, null = not found, Expense = found
  const [expense, setExpense] = useState<Expense | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoading) {
      const found = expenses.find((e) => e.id === params.id);
      setExpense(found ?? null);
    }
  }, [isLoading, expenses, params.id]);

  if (isLoading || expense === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (expense === null) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <p className="text-gray-500 mb-4">Expense not found.</p>
        <Link
          href="/expenses"
          className="text-indigo-600 hover:text-indigo-700 text-sm"
        >
          Back to expenses
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Expense</h1>
        <p className="text-gray-500 text-sm mt-1">Update expense details</p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <ExpenseForm expense={expense} />
      </div>
    </div>
  );
}
