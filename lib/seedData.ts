import { Expense, CATEGORIES } from "@/types/expense";
import { generateId } from "./utils";

export function generateSeedData(): Expense[] {
  const now = new Date();
  const expenses: Expense[] = [];

  const descriptions: Record<string, string[]> = {
    Food: [
      "Grocery shopping",
      "Restaurant lunch",
      "Coffee & pastry",
      "Pizza delivery",
      "Farmers market",
      "Takeout dinner",
    ],
    Transportation: [
      "Gas fill-up",
      "Uber ride",
      "Metro card refill",
      "Parking fee",
      "Monthly bus pass",
      "Car wash",
    ],
    Entertainment: [
      "Netflix subscription",
      "Movie tickets",
      "Concert tickets",
      "Video game",
      "Spotify Premium",
      "Museum tickets",
    ],
    Shopping: [
      "Clothing store",
      "Amazon order",
      "Electronics",
      "Home decor",
      "Books",
      "Sports gear",
    ],
    Bills: [
      "Electricity bill",
      "Internet service",
      "Phone bill",
      "Rent payment",
      "Water utility",
      "Insurance premium",
    ],
    Other: [
      "Gym membership",
      "Doctor copay",
      "Haircut",
      "Donation",
      "Birthday gift",
      "Pet supplies",
    ],
  };

  const amountRanges: Record<string, [number, number]> = {
    Bills: [50, 250],
    Shopping: [20, 200],
    Food: [8, 90],
    Transportation: [5, 60],
    Entertainment: [10, 120],
    Other: [15, 150],
  };

  for (let i = 0; i < 45; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - Math.floor(Math.random() * 60));
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const descs = descriptions[category];
    const description = descs[Math.floor(Math.random() * descs.length)];
    const [min, max] = amountRanges[category];
    const amount = Math.round((min + Math.random() * (max - min)) * 100) / 100;

    expenses.push({
      id: generateId(),
      date: date.toISOString().split("T")[0],
      amount,
      category,
      description,
      createdAt: date.toISOString(),
    });
  }

  return expenses.sort((a, b) => b.date.localeCompare(a.date));
}
