import { Expense, Category } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";

// ── Legacy export (used by /expenses page) ─────────────────────────────────

export function exportToCSV(expenses: Expense[]): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((r) => r.join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `expenses-${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ── Advanced export helpers ────────────────────────────────────────────────

export function filterExpenses(
  expenses: Expense[],
  startDate: string,
  endDate: string,
  categories: Category[]
): Expense[] {
  return expenses.filter((e) => {
    if (startDate && e.date < startDate) return false;
    if (endDate && e.date > endDate) return false;
    if (categories.length > 0 && !categories.includes(e.category)) return false;
    return true;
  });
}

export function downloadCSV(expenses: Expense[], filename: string): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);

  const content = [headers.join(","), ...rows.map((r) => r.join(","))].join(
    "\n"
  );
  triggerDownload(content, `${filename}.csv`, "text/csv;charset=utf-8;");
}

export function downloadJSON(expenses: Expense[], filename: string): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    count: expenses.length,
    totalAmount: expenses.reduce((s, e) => s + e.amount, 0),
    expenses: expenses.map((e) => ({
      date: e.date,
      category: e.category,
      description: e.description,
      amount: e.amount,
    })),
  };
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `${filename}.json`,
    "application/json"
  );
}

export function downloadPDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const rows = expenses
    .map(
      (e) => `
      <tr>
        <td>${e.date}</td>
        <td><span class="badge badge-${e.category.toLowerCase()}">${e.category}</span></td>
        <td>${e.description}</td>
        <td class="amount">${formatCurrency(e.amount)}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${filename}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 13px; color: #111827; padding: 32px; }
    header { margin-bottom: 24px; }
    h1 { font-size: 22px; font-weight: 700; color: #1e1b4b; }
    .meta { color: #6b7280; font-size: 12px; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    thead tr { background: #4f46e5; color: #fff; }
    th { padding: 10px 14px; text-align: left; font-size: 12px; font-weight: 600; letter-spacing: .03em; }
    td { padding: 9px 14px; border-bottom: 1px solid #f3f4f6; vertical-align: middle; }
    tr:nth-child(even) td { background: #f9fafb; }
    td.amount { text-align: right; font-weight: 600; }
    tfoot tr td { border-top: 2px solid #4f46e5; font-weight: 700; padding-top: 11px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; }
    .badge-food { background:#fee2e2; color:#b91c1c; }
    .badge-transportation { background:#dbeafe; color:#1d4ed8; }
    .badge-entertainment { background:#ede9fe; color:#6d28d9; }
    .badge-shopping { background:#fef3c7; color:#92400e; }
    .badge-bills { background:#d1fae5; color:#065f46; }
    .badge-other { background:#f3f4f6; color:#374151; }
    .print-btn { margin-top: 24px; padding: 10px 20px; background: #4f46e5; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
    @media print { .print-btn { display: none; } }
  </style>
</head>
<body>
  <header>
    <h1>Expense Report</h1>
    <p class="meta">Exported ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} &nbsp;·&nbsp; ${expenses.length} record${expenses.length !== 1 ? "s" : ""} &nbsp;·&nbsp; Total: ${formatCurrency(total)}</p>
  </header>
  <table>
    <thead>
      <tr>
        <th>Date</th><th>Category</th><th>Description</th><th style="text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr>
        <td colspan="3">Total</td>
        <td class="amount">${formatCurrency(total)}</td>
      </tr>
    </tfoot>
  </table>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  <script>
    window.addEventListener("load", () => setTimeout(() => window.print(), 250));
  </script>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

// ── Internal helper ────────────────────────────────────────────────────────

function triggerDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
