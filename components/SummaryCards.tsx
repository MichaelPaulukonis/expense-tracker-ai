"use client";

import { Expense } from "@/types/expense";
import { formatCurrency, getCurrentMonth } from "@/lib/utils";
import { TrendingUp, Calendar, Tag, Receipt } from "lucide-react";

export default function SummaryCards({ expenses }: { expenses: Expense[] }) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const { start, end } = getCurrentMonth();
  const monthlyExpenses = expenses.filter(
    (e) => e.date >= start && e.date <= end
  );
  const monthlyTotal = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryTotals = expenses.reduce(
    (acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    },
    {} as Record<string, number>
  );
  const topCategory = Object.entries(categoryTotals).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const cards = [
    {
      label: "Total Expenses",
      value: formatCurrency(total),
      sub: `${expenses.length} transactions`,
      icon: <TrendingUp size={20} />,
      color: "bg-indigo-500",
    },
    {
      label: "This Month",
      value: formatCurrency(monthlyTotal),
      sub: `${monthlyExpenses.length} transactions`,
      icon: <Calendar size={20} />,
      color: "bg-emerald-500",
    },
    {
      label: "Top Category",
      value: topCategory?.[0] ?? "N/A",
      sub: topCategory ? formatCurrency(topCategory[1]) : "No data",
      icon: <Tag size={20} />,
      color: "bg-amber-500",
    },
    {
      label: "Avg Transaction",
      value:
        expenses.length > 0
          ? formatCurrency(total / expenses.length)
          : "$0.00",
      sub: "per expense",
      icon: <Receipt size={20} />,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-500">
              {card.label}
            </span>
            <div className={`${card.color} p-2 rounded-lg text-white`}>
              {card.icon}
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {card.value}
          </div>
          <div className="text-sm text-gray-500">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}
