import { Expense } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";

// ── Core types ─────────────────────────────────────────────────────────────

export type ExportFormat = "csv" | "json" | "pdf";
export type ExportDestination =
  | "local"
  | "email"
  | "google-sheets"
  | "dropbox"
  | "onedrive"
  | "notion";
export type ExportFrequency = "daily" | "weekly" | "monthly";
export type IntegrationId =
  | "google-sheets"
  | "google-drive"
  | "dropbox"
  | "onedrive"
  | "notion"
  | "slack";

export interface ExportRecord {
  id: string;
  timestamp: string;
  templateName: string;
  format: string;
  recordCount: number;
  fileSizeKB: number;
  destination: ExportDestination;
  status: "success" | "failed";
  filename: string;
}

export interface ScheduledExport {
  id: string;
  name: string;
  frequency: ExportFrequency;
  format: ExportFormat;
  templateId: string;
  destination: ExportDestination;
  email?: string;
  enabled: boolean;
  nextRun: string;
  lastRun?: string;
  createdAt: string;
}

export interface IntegrationStatus {
  id: IntegrationId;
  connected: boolean;
  account?: string;
  connectedAt?: string;
  lastSync?: string;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  emoji: string;
  dateRange:
    | "all"
    | "current-month"
    | "current-year"
    | "last-month"
    | "last-3-months";
  format: ExportFormat;
  tag?: "Popular" | "Tax" | "New";
}

// ── Template definitions ───────────────────────────────────────────────────

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: "tax-report",
    name: "Tax Report",
    description: "Full year, all categories — ready for your accountant",
    emoji: "🧾",
    dateRange: "current-year",
    format: "csv",
    tag: "Tax",
  },
  {
    id: "monthly-summary",
    name: "Monthly Summary",
    description: "This month's breakdown in a print-ready report",
    emoji: "📊",
    dateRange: "current-month",
    format: "pdf",
    tag: "Popular",
  },
  {
    id: "category-analysis",
    name: "Category Analysis",
    description: "3-month spending patterns, structured for analysis",
    emoji: "🔍",
    dateRange: "last-3-months",
    format: "json",
  },
  {
    id: "quick-backup",
    name: "Full Backup",
    description: "Complete data export for portability and archiving",
    emoji: "💾",
    dateRange: "all",
    format: "json",
    tag: "New",
  },
  {
    id: "budget-review",
    name: "Budget Review",
    description: "Last month's data for your finance review meeting",
    emoji: "📋",
    dateRange: "last-month",
    format: "csv",
  },
  {
    id: "custom",
    name: "Custom Export",
    description: "All data, all time, in a simple spreadsheet",
    emoji: "⚙️",
    dateRange: "all",
    format: "csv",
  },
];

// ── Integration metadata ───────────────────────────────────────────────────

export const INTEGRATION_META: Record<
  IntegrationId,
  {
    name: string;
    emoji: string;
    description: string;
    accentText: string;
    accentBorder: string;
    accentBg: string;
    connectSteps: string[];
    fakeAccount: string;
  }
> = {
  "google-sheets": {
    name: "Google Sheets",
    emoji: "📗",
    description: "Auto-sync exports to a live spreadsheet",
    accentText: "text-green-700",
    accentBorder: "border-green-200",
    accentBg: "bg-green-50",
    connectSteps: [
      "Opening Google sign-in…",
      "Requesting Sheets access…",
      "Authorizing account…",
    ],
    fakeAccount: "user@gmail.com",
  },
  "google-drive": {
    name: "Google Drive",
    emoji: "📁",
    description: "Save export files directly to your Drive",
    accentText: "text-blue-700",
    accentBorder: "border-blue-200",
    accentBg: "bg-blue-50",
    connectSteps: [
      "Opening Google sign-in…",
      "Requesting Drive access…",
      "Authorizing account…",
    ],
    fakeAccount: "user@gmail.com",
  },
  dropbox: {
    name: "Dropbox",
    emoji: "📦",
    description: "Automatic file backup on every export",
    accentText: "text-sky-700",
    accentBorder: "border-sky-200",
    accentBg: "bg-sky-50",
    connectSteps: [
      "Opening Dropbox…",
      "Requesting permissions…",
      "Linking account…",
    ],
    fakeAccount: "user@example.com",
  },
  onedrive: {
    name: "OneDrive",
    emoji: "☁️",
    description: "Microsoft 365 cloud sync",
    accentText: "text-blue-600",
    accentBorder: "border-blue-200",
    accentBg: "bg-blue-50",
    connectSteps: [
      "Connecting to Microsoft…",
      "Requesting OneDrive access…",
      "Authorizing account…",
    ],
    fakeAccount: "user@outlook.com",
  },
  notion: {
    name: "Notion",
    emoji: "📝",
    description: "Push expenses to a Notion database",
    accentText: "text-gray-800",
    accentBorder: "border-gray-300",
    accentBg: "bg-gray-50",
    connectSteps: [
      "Opening Notion…",
      "Loading workspaces…",
      "Linking workspace…",
    ],
    fakeAccount: "My Workspace",
  },
  slack: {
    name: "Slack",
    emoji: "💬",
    description: "Send export summaries to a channel",
    accentText: "text-purple-700",
    accentBorder: "border-purple-200",
    accentBg: "bg-purple-50",
    connectSteps: [
      "Opening Slack…",
      "Loading workspaces…",
      "Authorizing channel…",
    ],
    fakeAccount: "#finance-exports",
  },
};

export const ALL_INTEGRATION_IDS: IntegrationId[] = [
  "google-sheets",
  "google-drive",
  "dropbox",
  "onedrive",
  "notion",
  "slack",
];

// ── Utilities ──────────────────────────────────────────────────────────────

function makeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function estimateFileSizeKB(
  recordCount: number,
  format: string
): number {
  const bytesPerRecord =
    format === "json" ? 180 : format === "pdf" ? 260 : 85;
  return Math.max(1, Math.round((recordCount * bytesPerRecord) / 1024 * 10) / 10);
}

export function computeNextRun(frequency: ExportFrequency): string {
  const d = new Date();
  if (frequency === "daily") {
    d.setDate(d.getDate() + 1);
    d.setHours(8, 0, 0, 0);
  } else if (frequency === "weekly") {
    const daysUntilMonday = ((8 - d.getDay()) % 7) || 7;
    d.setDate(d.getDate() + daysUntilMonday);
    d.setHours(8, 0, 0, 0);
  } else {
    d.setMonth(d.getMonth() + 1, 1);
    d.setHours(8, 0, 0, 0);
  }
  return d.toISOString();
}

export function filterExpensesByDateRange(
  expenses: Expense[],
  dateRange: ExportTemplate["dateRange"]
): Expense[] {
  const now = new Date();
  let start = "";
  let end = "";

  if (dateRange === "current-month") {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];
  } else if (dateRange === "last-month") {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      .toISOString()
      .split("T")[0];
    end = new Date(now.getFullYear(), now.getMonth(), 0)
      .toISOString()
      .split("T")[0];
  } else if (dateRange === "current-year") {
    start = `${now.getFullYear()}-01-01`;
    end = `${now.getFullYear()}-12-31`;
  } else if (dateRange === "last-3-months") {
    const ago = new Date(now);
    ago.setMonth(ago.getMonth() - 3);
    start = ago.toISOString().split("T")[0];
    end = now.toISOString().split("T")[0];
  }

  return expenses.filter((e) => {
    if (start && e.date < start) return false;
    if (end && e.date > end) return false;
    return true;
  });
}

// ── localStorage persistence ───────────────────────────────────────────────

const HISTORY_KEY = "exp_export_history_v3";
const SCHEDULES_KEY = "exp_scheduled_v3";
const INTEGRATIONS_KEY = "exp_integrations_v3";

export function loadHistory(): ExportRecord[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addHistoryRecord(
  record: Omit<ExportRecord, "id">
): ExportRecord {
  const full: ExportRecord = { ...record, id: makeId() };
  const updated = [full, ...loadHistory()].slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return full;
}

export function clearHistory(): void {
  localStorage.setItem(HISTORY_KEY, "[]");
}

export function loadSchedules(): ScheduledExport[] {
  try {
    return JSON.parse(localStorage.getItem(SCHEDULES_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveSchedules(schedules: ScheduledExport[]): void {
  localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
}

export function addSchedule(
  s: Omit<ScheduledExport, "id" | "createdAt">
): ScheduledExport {
  const full: ScheduledExport = {
    ...s,
    id: makeId(),
    createdAt: new Date().toISOString(),
  };
  saveSchedules([...loadSchedules(), full]);
  return full;
}

export function loadIntegrations(): IntegrationStatus[] {
  try {
    return JSON.parse(localStorage.getItem(INTEGRATIONS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveIntegration(integration: IntegrationStatus): void {
  const all = loadIntegrations().filter((i) => i.id !== integration.id);
  localStorage.setItem(
    INTEGRATIONS_KEY,
    JSON.stringify([...all, integration])
  );
}

export function getIntegration(id: IntegrationId): IntegrationStatus {
  return loadIntegrations().find((i) => i.id === id) ?? { id, connected: false };
}

// ── Browser download functions ─────────────────────────────────────────────

// Spreadsheet apps interpret leading =, +, -, @ as formula triggers. Prefixing
// with a single quote forces the cell to be read as plain text instead.
function sanitizeCsvCell(value: string): string {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function doDownloadCSV(expenses: Expense[], filename: string): void {
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    `"${sanitizeCsvCell(e.description).replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);
  const content = [
    "Date,Category,Description,Amount",
    ...rows.map((r) => r.join(",")),
  ].join("\n");
  triggerDownload(content, `${filename}.csv`, "text/csv;charset=utf-8;");
}

export function doDownloadJSON(expenses: Expense[], filename: string): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    count: expenses.length,
    totalAmount: parseFloat(
      expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)
    ),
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

export function doDownloadPDF(expenses: Expense[], filename: string): boolean {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const rows = expenses
    .map(
      (e) => `<tr>
      <td>${escapeHtml(e.date)}</td><td>${escapeHtml(e.category)}</td><td>${escapeHtml(e.description)}</td>
      <td style="text-align:right;font-weight:600">${formatCurrency(e.amount)}</td>
    </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/>
<title>${escapeHtml(filename)}</title><style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:-apple-system,sans-serif;font-size:13px;padding:32px;color:#111}
h1{font-size:20px;font-weight:700;color:#1e1b4b;margin-bottom:4px}
.sub{color:#6b7280;font-size:12px;margin-bottom:24px}
table{width:100%;border-collapse:collapse}
thead tr{background:#4f46e5;color:#fff}
th{padding:10px 14px;text-align:left;font-size:12px}
td{padding:9px 14px;border-bottom:1px solid #f3f4f6}
tr:nth-child(even) td{background:#f9fafb}
tfoot td{border-top:2px solid #4f46e5;font-weight:700;padding-top:11px}
.btn{margin-top:24px;padding:10px 20px;background:#4f46e5;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer}
@media print{.btn{display:none}}
</style></head><body>
<h1>Expense Report</h1>
<p class="sub">Generated ${new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })} &nbsp;·&nbsp; ${expenses.length} records &nbsp;·&nbsp; Total: ${formatCurrency(total)}</p>
<table>
<thead><tr><th>Date</th><th>Category</th><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
<tbody>${rows}</tbody>
<tfoot><tr><td colspan="3">Total</td><td style="text-align:right">${formatCurrency(total)}</td></tr></tfoot>
</table>
<button class="btn" onclick="window.print()">Print / Save as PDF</button>
<script>window.addEventListener("load",()=>setTimeout(()=>window.print(),250))</script>
</body></html>`;

  const win = window.open("", "_blank");
  if (!win) return false;
  win.document.write(html);
  win.document.close();
  return true;
}

function triggerDownload(
  content: string,
  filename: string,
  mime: string
): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
