"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { Expense, ExpenseFormData } from "@/types/expense";
import { loadExpenses, saveExpenses } from "@/lib/storage";
import { generateId } from "@/lib/utils";
import { generateSeedData } from "@/lib/seedData";

interface ExpenseContextType {
  expenses: Expense[];
  addExpense: (data: ExpenseFormData) => Expense;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  isLoading: boolean;
}

const ExpenseContext = createContext<ExpenseContextType | null>(null);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = loadExpenses();
    const data = stored.length > 0 ? stored : generateSeedData();
    if (stored.length === 0) saveExpenses(data);
    // Deliberately set after mount, not via lazy useState init: server has no
    // localStorage, so matching that on first client render avoids a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpenses(data);
    setIsLoading(false);
  }, []);

  const addExpense = useCallback((data: ExpenseFormData): Expense => {
    const newExpense: Expense = {
      id: generateId(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => {
      const updated = [newExpense, ...prev].sort((a, b) =>
        b.date.localeCompare(a.date)
      );
      saveExpenses(updated);
      return updated;
    });
    return newExpense;
  }, []);

  const updateExpense = useCallback(
    (id: string, data: ExpenseFormData) => {
      setExpenses((prev) => {
        const updated = prev
          .map((e) => (e.id === id ? { ...e, ...data } : e))
          .sort((a, b) => b.date.localeCompare(a.date));
        saveExpenses(updated);
        return updated;
      });
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      saveExpenses(updated);
      return updated;
    });
  }, []);

  return (
    <ExpenseContext.Provider
      value={{ expenses, addExpense, updateExpense, deleteExpense, isLoading }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context)
    throw new Error("useExpenses must be used within ExpenseProvider");
  return context;
}
