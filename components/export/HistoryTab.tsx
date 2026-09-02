"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FileText,
  FileJson,
  File,
  Mail,
  Cloud,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
  Download,
} from "lucide-react";
import {
  ExportRecord,
  loadHistory,
  clearHistory,
  formatRelativeTime,
} from "@/lib/cloudExportStore";

const FORMAT_META: Record<
  string,
  { icon: React.ElementType; color: string; bg: string; label: string }
> = {
  csv: {
    icon: FileText,
    color: "text-emerald-700",
    bg: "bg-emerald-100",
    label: "CSV",
  },
  json: {
    icon: FileJson,
    color: "text-blue-700",
    bg: "bg-blue-100",
    label: "JSON",
  },
  pdf: {
    icon: File,
    color: "text-red-700",
    bg: "bg-red-100",
    label: "PDF",
  },
  email: {
    icon: Mail,
    color: "text-purple-700",
    bg: "bg-purple-100",
    label: "Email",
  },
  sheets: {
    icon: Cloud,
    color: "text-green-700",
    bg: "bg-green-100",
    label: "Sheets",
  },
};

const FALLBACK_META = {
  icon: Download,
  color: "text-gray-600",
  bg: "bg-gray-100",
  label: "File",
};

const DEST_LABEL: Record<string, string> = {
  local: "Downloaded",
  email: "Emailed",
  "google-sheets": "→ Google Sheets",
  dropbox: "→ Dropbox",
  onedrive: "→ OneDrive",
  notion: "→ Notion",
};

export default function HistoryTab() {
  const [records, setRecords] = useState<ExportRecord[]>([]);

  const refresh = useCallback(() => {
    setRecords(loadHistory());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  function handleClear() {
    clearHistory();
    setRecords([]);
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
        <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <RefreshCw size={22} className="text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-500">No export history</p>
        <p className="text-xs text-gray-400 mt-1">
          Your export activity will appear here as a timeline
        </p>
      </div>
    );
  }

  return (
    <div className="p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Export History ({records.length})
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Refresh"
          >
            <RefreshCw size={13} />
          </button>
          <button
            onClick={handleClear}
            className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
            title="Clear history"
          >
            <Trash2 size={12} /> Clear all
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical spine */}
        <div className="absolute left-[18px] top-0 bottom-0 w-px bg-gradient-to-b from-indigo-200 via-gray-200 to-transparent" />

        <div className="space-y-2">
          {records.map((record, idx) => {
            const meta = FORMAT_META[record.format] ?? FALLBACK_META;
            const Icon = meta.icon;
            const isFirst = idx === 0;

            return (
              <div key={record.id} className="relative flex gap-3 pl-2">
                {/* Timeline node */}
                <div
                  className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 border-white shadow-sm ${meta.bg}`}
                >
                  <Icon size={14} className={meta.color} />
                </div>

                {/* Card */}
                <div
                  className={`flex-1 rounded-xl p-3 mb-2 border transition-all hover:shadow-sm ${
                    isFirst
                      ? "border-indigo-200 bg-indigo-50/50"
                      : "border-gray-100 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      {/* Title row */}
                      <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                        {isFirst && (
                          <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full font-semibold leading-none">
                            Latest
                          </span>
                        )}
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {record.templateName}
                        </p>
                        {record.status === "success" ? (
                          <CheckCircle
                            size={12}
                            className="text-emerald-500 shrink-0"
                          />
                        ) : (
                          <XCircle
                            size={12}
                            className="text-red-500 shrink-0"
                          />
                        )}
                      </div>

                      {/* Meta row */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs font-bold px-1.5 py-0.5 rounded uppercase ${meta.bg} ${meta.color}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-xs text-gray-400">
                          {record.recordCount} records · {record.fileSizeKB} KB
                        </span>
                        <span className="text-xs text-gray-400">
                          {DEST_LABEL[record.destination] ??
                            record.destination}
                        </span>
                      </div>
                    </div>

                    {/* Timestamp */}
                    <p className="text-xs text-gray-400 shrink-0 mt-0.5 whitespace-nowrap">
                      {formatRelativeTime(record.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Storage note */}
      {records.length >= 10 && (
        <p className="text-xs text-gray-400 text-center mt-4">
          Showing last {records.length} exports · history capped at 50
        </p>
      )}
    </div>
  );
}
