"use client";

import { useState } from "react";
import {
  Download,
  ArrowRight,
  CheckCircle,
  Loader2,
  ChevronLeft,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Expense } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import {
  EXPORT_TEMPLATES,
  ExportTemplate,
  filterExpensesByDateRange,
  doDownloadCSV,
  doDownloadJSON,
  doDownloadPDF,
  addHistoryRecord,
  estimateFileSizeKB,
} from "@/lib/cloudExportStore";

type Phase = "list" | "confirm" | "exporting" | "done" | "error";

const TAG_STYLES: Record<string, string> = {
  Popular: "bg-indigo-100 text-indigo-700",
  Tax: "bg-emerald-100 text-emerald-700",
  New: "bg-amber-100 text-amber-700",
};

const DATE_RANGE_LABEL: Record<ExportTemplate["dateRange"], string> = {
  all: "All time",
  "current-month": "This month",
  "current-year": "This year",
  "last-month": "Last month",
  "last-3-months": "Last 3 months",
};

interface Props {
  expenses: Expense[];
  onExported: () => void;
}

export default function ExportNowTab({ expenses, onExported }: Props) {
  const [selected, setSelected] = useState<ExportTemplate | null>(null);
  const [phase, setPhase] = useState<Phase>("list");

  const filtered = selected
    ? filterExpensesByDateRange(expenses, selected.dateRange)
    : [];
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  function selectTemplate(t: ExportTemplate) {
    setSelected(t);
    setPhase("confirm");
  }

  function goBack() {
    setSelected(null);
    setPhase("list");
  }

  async function handleExport() {
    if (!selected) return;
    setPhase("exporting");
    await new Promise((r) => setTimeout(r, 800));
    const today = new Date().toISOString().split("T")[0];
    const filename = `${selected.id}-${today}`;

    if (selected.format === "csv") {
      doDownloadCSV(filtered, filename);
    } else if (selected.format === "json") {
      doDownloadJSON(filtered, filename);
    } else {
      const opened = doDownloadPDF(filtered, filename);
      if (!opened) {
        setPhase("error");
        return;
      }
    }

    addHistoryRecord({
      timestamp: new Date().toISOString(),
      templateName: selected.name,
      format: selected.format,
      recordCount: filtered.length,
      fileSizeKB: estimateFileSizeKB(filtered.length, selected.format),
      destination: "local",
      status: "success",
      filename,
    });

    setPhase("done");
  }

  // ── Done screen ──────────────────────────────────────────
  if (phase === "done") {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle size={30} className="text-emerald-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          Export Complete!
        </h3>
        <p className="text-sm text-gray-500 mb-1">
          {filtered.length} records exported as{" "}
          {selected!.format.toUpperCase()}
        </p>
        <p className="text-xs text-gray-400 mb-7">
          {selected?.format !== "pdf"
            ? "File saved to your downloads folder"
            : "Report opened in a new tab — use Print to save as PDF"}
        </p>
        <div className="flex gap-3">
          <button
            onClick={goBack}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Export Another
          </button>
          <button
            onClick={onExported}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            View History <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  // ── Error screen ──────────────────────────────────────────
  if (phase === "error") {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <XCircle size={30} className="text-red-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          Pop-up Blocked
        </h3>
        <p className="text-sm text-gray-500 mb-7 max-w-xs">
          Your browser blocked the report tab. Allow pop-ups for this site
          and try again.
        </p>
        <button
          onClick={() => setPhase("confirm")}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  // ── Exporting screen ─────────────────────────────────────
  if (phase === "exporting") {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <Loader2 size={36} className="text-indigo-600 animate-spin mb-4" />
        <p className="text-sm font-medium text-gray-700">
          Preparing your export…
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Processing {filtered.length} records
        </p>
      </div>
    );
  }

  // ── Confirm screen ───────────────────────────────────────
  if (phase === "confirm" && selected) {
    return (
      <div className="p-5">
        <button
          onClick={goBack}
          className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 mb-5 transition-colors"
        >
          <ChevronLeft size={15} /> All templates
        </button>

        <div className="flex items-center gap-3 mb-5">
          <span className="text-4xl">{selected.emoji}</span>
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              {selected.name}
            </h3>
            <p className="text-xs text-gray-500">{selected.description}</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          {[
            { label: "Records", value: filtered.length.toString() },
            { label: "Total Value", value: formatCurrency(total) },
            {
              label: "Est. File Size",
              value: `${estimateFileSizeKB(filtered.length, selected.format)} KB`,
            },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white border border-gray-200 rounded-xl p-3 text-center">
              <p className="text-base font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Format + date range info */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-5 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Format</span>
            <span className="font-semibold text-indigo-700 uppercase">
              {selected.format}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Date range</span>
            <span className="font-medium text-gray-800">
              {DATE_RANGE_LABEL[selected.dateRange]}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Destination</span>
            <span className="font-medium text-gray-800">Local download</span>
          </div>
        </div>

        {filtered.length === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-xs text-amber-800">
            ⚠️ No records match this template&apos;s date range. Try a
            different template or check your data.
          </div>
        )}

        <button
          onClick={handleExport}
          disabled={filtered.length === 0}
          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Download size={17} />
          Download {selected.name}
        </button>
      </div>
    );
  }

  // ── Template list ────────────────────────────────────────
  return (
    <div className="p-5">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={14} className="text-indigo-400" />
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Export Templates
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {EXPORT_TEMPLATES.map((t) => {
          const count = filterExpensesByDateRange(expenses, t.dateRange).length;
          return (
            <button
              key={t.id}
              onClick={() => selectTemplate(t)}
              className="group relative text-left p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all"
            >
              {t.tag && (
                <span
                  className={`absolute top-2.5 right-2.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${TAG_STYLES[t.tag]}`}
                >
                  {t.tag}
                </span>
              )}
              <span className="text-2xl block mb-2">{t.emoji}</span>
              <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors pr-8">
                {t.name}
              </p>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed line-clamp-2">
                {t.description}
              </p>
              <div className="flex items-center gap-1.5 mt-3">
                <span className="text-xs font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase">
                  {t.format}
                </span>
                <span className="text-xs text-gray-400">{count} records</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
