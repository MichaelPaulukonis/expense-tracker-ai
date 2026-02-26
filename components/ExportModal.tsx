"use client";

import { useState, useMemo, useEffect } from "react";
import {
  X,
  Download,
  FileText,
  FileJson,
  FileImage,
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckSquare,
  Square,
  FileDown,
} from "lucide-react";
import { Expense, Category, CATEGORIES } from "@/types/expense";
import { formatCurrency, formatDate, CATEGORY_BG } from "@/lib/utils";
import {
  filterExpenses,
  downloadCSV,
  downloadJSON,
  downloadPDF,
} from "@/lib/exportUtils";

type ExportFormat = "csv" | "json" | "pdf";

interface ExportModalProps {
  expenses: Expense[];
  onClose: () => void;
}

const FORMAT_META: Record<
  ExportFormat,
  { label: string; desc: string; ext: string; icon: React.ElementType }
> = {
  csv: { label: "CSV", desc: "Spreadsheet-ready", ext: ".csv", icon: FileText },
  json: {
    label: "JSON",
    desc: "Developer-friendly",
    ext: ".json",
    icon: FileJson,
  },
  pdf: {
    label: "PDF",
    desc: "Print-ready report",
    ext: ".pdf",
    icon: FileImage,
  },
};

const TODAY = new Date().toISOString().split("T")[0];

export default function ExportModal({ expenses, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(
    new Set(CATEGORIES)
  );
  const [filename, setFilename] = useState(`expenses-${TODAY}`);
  const [isExporting, setIsExporting] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);

  // Escape key closes modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const filtered = useMemo(
    () =>
      filterExpenses(
        expenses,
        startDate,
        endDate,
        Array.from(selectedCategories)
      ),
    [expenses, startDate, endDate, selectedCategories]
  );

  const totalAmount = useMemo(
    () => filtered.reduce((s, e) => s + e.amount, 0),
    [filtered]
  );

  const allCatsSelected = selectedCategories.size === CATEGORIES.length;
  const previewLimit = 8;
  const previewRows = showFullPreview ? filtered : filtered.slice(0, previewLimit);
  const hiddenCount = filtered.length - previewLimit;

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  function toggleAllCategories() {
    setSelectedCategories(
      allCatsSelected ? new Set() : new Set(CATEGORIES)
    );
  }

  async function handleExport() {
    if (filtered.length === 0 || isExporting) return;
    setIsExporting(true);
    await new Promise((r) => setTimeout(r, 500)); // show loading state

    try {
      if (format === "csv") downloadCSV(filtered, filename);
      else if (format === "json") downloadJSON(filtered, filename);
      else downloadPDF(filtered, filename);

      if (format !== "pdf") onClose();
    } finally {
      setIsExporting(false);
    }
  }

  const ext = FORMAT_META[format].ext;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Export Expenses"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">

          {/* ── Header ──────────────────────────────────────── */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 p-2 rounded-xl">
                <FileDown size={18} className="text-indigo-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Export Expenses
                </h2>
                <p className="text-xs text-gray-500">
                  Choose format, apply filters, then download
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* ── Scrollable body ──────────────────────────────── */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

            {/* Format selector */}
            <section>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Export Format
              </p>
              <div className="grid grid-cols-3 gap-3">
                {(Object.entries(FORMAT_META) as [ExportFormat, typeof FORMAT_META[ExportFormat]][]).map(
                  ([key, meta]) => {
                    const Icon = meta.icon;
                    const active = format === key;
                    return (
                      <button
                        key={key}
                        onClick={() => setFormat(key)}
                        className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm font-medium ${
                          active
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                            : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {active && (
                          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500" />
                        )}
                        <Icon size={24} />
                        <span>{meta.label}</span>
                        <span className="text-xs font-normal opacity-70">
                          {meta.desc}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </section>

            {/* Date range */}
            <section>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Date Range
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    From
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    max={endDate || TODAY}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">To</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    max={TODAY}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
              {!startDate && !endDate && (
                <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  No date filter — all dates included
                </p>
              )}
            </section>

            {/* Category filter */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Categories
                </p>
                <button
                  onClick={toggleAllCategories}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                >
                  {allCatsSelected ? "Deselect all" : "Select all"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => {
                  const checked = selectedCategories.has(cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${
                        checked
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600"
                      }`}
                    >
                      {checked ? (
                        <CheckSquare size={14} className="shrink-0" />
                      ) : (
                        <Square size={14} className="shrink-0" />
                      )}
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Filename */}
            <section>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Filename
              </p>
              <div className="flex items-stretch border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-shadow">
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm outline-none bg-white"
                  placeholder="my-expenses"
                />
                <span className="flex items-center px-3 bg-gray-50 border-l border-gray-300 text-sm text-gray-500 font-mono">
                  {ext}
                </span>
              </div>
            </section>

            {/* Export summary */}
            <section>
              {filtered.length === 0 ? (
                <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <div className="text-amber-500 text-xl">⚠️</div>
                  <div>
                    <p className="text-sm font-semibold text-amber-800">
                      No records match your filters
                    </p>
                    <p className="text-xs text-amber-600 mt-0.5">
                      Try widening the date range or selecting more categories.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">
                      Ready to export
                    </p>
                    <p className="text-xs text-emerald-600 mt-0.5">
                      {filtered.length} record
                      {filtered.length !== 1 ? "s" : ""} &nbsp;·&nbsp; Total:{" "}
                      {formatCurrency(totalAmount)}
                    </p>
                  </div>
                  <div className="text-4xl font-bold text-emerald-600 tabular-nums">
                    {filtered.length}
                  </div>
                </div>
              )}
            </section>

            {/* Preview table */}
            {filtered.length > 0 && (
              <section>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Preview
                  {filtered.length > previewLimit && !showFullPreview && (
                    <span className="normal-case font-normal ml-2 text-gray-400">
                      (first {previewLimit} of {filtered.length})
                    </span>
                  )}
                </p>
                <div className="rounded-xl border border-gray-200 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left text-xs font-medium text-gray-500 px-3 py-2.5">
                          Date
                        </th>
                        <th className="text-left text-xs font-medium text-gray-500 px-3 py-2.5">
                          Category
                        </th>
                        <th className="text-left text-xs font-medium text-gray-500 px-3 py-2.5">
                          Description
                        </th>
                        <th className="text-right text-xs font-medium text-gray-500 px-3 py-2.5">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {previewRows.map((e) => (
                        <tr key={e.id} className="hover:bg-gray-50">
                          <td className="px-3 py-2.5 text-gray-600 whitespace-nowrap text-xs">
                            {formatDate(e.date)}
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BG[e.category]}`}
                            >
                              {e.category}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-gray-700 max-w-[160px] truncate text-xs">
                            {e.description}
                          </td>
                          <td className="px-3 py-2.5 text-gray-900 font-semibold text-right text-xs whitespace-nowrap">
                            {formatCurrency(e.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filtered.length > previewLimit && (
                    <button
                      onClick={() => setShowFullPreview((v) => !v)}
                      className="w-full py-2.5 text-xs text-indigo-600 hover:bg-gray-50 flex items-center justify-center gap-1.5 border-t border-gray-200 transition-colors font-medium"
                    >
                      {showFullPreview ? (
                        <>
                          <ChevronUp size={12} /> Show less
                        </>
                      ) : (
                        <>
                          <ChevronDown size={12} /> Show {hiddenCount} more
                        </>
                      )}
                    </button>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* ── Footer ──────────────────────────────────────── */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl shrink-0">
            <p className="text-xs text-gray-400">
              {format === "pdf"
                ? "PDF opens in a new tab — use browser print to save"
                : `File will be saved as ${filename}${ext}`}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                disabled={filtered.length === 0 || isExporting}
                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {isExporting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Exporting…
                  </>
                ) : (
                  <>
                    <Download size={15} />
                    Export {format.toUpperCase()}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
