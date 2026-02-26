"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, Category, Expense, ExpenseFormData } from "@/types/expense";
import { useExpenses } from "@/context/ExpenseContext";

export default function ExpenseForm({ expense }: { expense?: Expense }) {
  const router = useRouter();
  const { addExpense, updateExpense } = useExpenses();
  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState<ExpenseFormData>({
    date: expense?.date ?? today,
    amount: expense?.amount ?? (0 as number),
    category: expense?.category ?? "Food",
    description: expense?.description ?? "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ExpenseFormData, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): boolean {
    const newErrors: Partial<Record<keyof ExpenseFormData, string>> = {};

    if (!formData.date) {
      newErrors.date = "Date is required";
    } else if (formData.date > today) {
      newErrors.date = "Date cannot be in the future";
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = "Amount must be greater than 0";
    } else if (formData.amount > 1_000_000) {
      newErrors.amount = "Amount cannot exceed $1,000,000";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length > 200) {
      newErrors.description = "Description cannot exceed 200 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const data = { ...formData, description: formData.description.trim() };

    if (expense) {
      updateExpense(expense.id, data);
    } else {
      addExpense(data);
    }

    router.push("/expenses");
  }

  const field = (key: keyof ExpenseFormData) => ({
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      const value =
        key === "amount" ? parseFloat(e.target.value) || 0 : e.target.value;
      setFormData((prev) => ({ ...prev, [key]: value }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            max={today}
            value={formData.date}
            {...field("date")}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.date ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{errors.date}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
              $
            </span>
            <input
              type="number"
              min="0.01"
              max="1000000"
              step="0.01"
              placeholder="0.00"
              value={formData.amount || ""}
              {...field("amount")}
              className={`w-full pl-7 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.amount ? "border-red-500" : "border-gray-300"
              }`}
            />
          </div>
          {errors.amount && (
            <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.category}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              category: e.target.value as Category,
            }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          value={formData.description}
          {...field("description")}
          placeholder="What was this expense for?"
          rows={3}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
            errors.description ? "border-red-500" : "border-gray-300"
          }`}
        />
        <div className="flex justify-between mt-1">
          <p className="text-sm text-red-600">{errors.description}</p>
          <span
            className={`text-xs ${
              formData.description.length > 180
                ? "text-red-500"
                : "text-gray-400"
            }`}
          >
            {formData.description.length}/200
          </span>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium transition-colors"
        >
          {isSubmitting ? "Saving..." : expense ? "Update Expense" : "Add Expense"}
        </button>
      </div>
    </form>
  );
}
