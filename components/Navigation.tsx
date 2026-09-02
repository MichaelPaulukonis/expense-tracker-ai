"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  List,
  PlusCircle,
  DollarSign,
  Tags,
  Store,
} from "lucide-react";

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <DollarSign className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold text-gray-900">
              ExpenseTracker
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <NavLink
              href="/"
              active={pathname === "/"}
              icon={<LayoutDashboard size={16} />}
              label="Dashboard"
            />
            <NavLink
              href="/expenses"
              active={pathname === "/expenses"}
              icon={<List size={16} />}
              label="Expenses"
            />
            <NavLink
              href="/reports/categories"
              active={pathname === "/reports/categories"}
              icon={<Tags size={16} />}
              label="Categories"
            />
            <NavLink
              href="/reports/vendors"
              active={pathname === "/reports/vendors"}
              icon={<Store size={16} />}
              label="Vendors"
            />
            <Link
              href="/expenses/new"
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
            >
              <PlusCircle size={16} />
              Add Expense
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  href,
  active,
  icon,
  label,
}: {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-indigo-50 text-indigo-700"
          : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
