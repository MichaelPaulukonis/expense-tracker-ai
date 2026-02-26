import { Category } from "@/types/expense";

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getCurrentMonth(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: start.toISOString().split("T")[0],
    end: end.toISOString().split("T")[0],
  };
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#ef4444",
  Transportation: "#3b82f6",
  Entertainment: "#8b5cf6",
  Shopping: "#f59e0b",
  Bills: "#10b981",
  Other: "#6b7280",
};

export const CATEGORY_BG: Record<Category, string> = {
  Food: "bg-red-100 text-red-700",
  Transportation: "bg-blue-100 text-blue-700",
  Entertainment: "bg-purple-100 text-purple-700",
  Shopping: "bg-amber-100 text-amber-700",
  Bills: "bg-emerald-100 text-emerald-700",
  Other: "bg-gray-100 text-gray-700",
};
