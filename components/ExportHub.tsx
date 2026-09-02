"use client";

import { useState, useEffect, useRef } from "react";
import { X, FileDown, Cloud, Calendar, Share2, Clock, Zap } from "lucide-react";
import { Expense } from "@/types/expense";
import ExportNowTab from "./export/ExportNowTab";
import IntegrationsTab from "./export/IntegrationsTab";
import ScheduleTab from "./export/ScheduleTab";
import ShareTab from "./export/ShareTab";
import HistoryTab from "./export/HistoryTab";
import { loadHistory } from "@/lib/cloudExportStore";

type Tab = "export" | "integrations" | "schedule" | "share" | "history";

interface TabMeta {
  id: Tab;
  label: string;
  icon: React.ElementType;
}

const TABS: TabMeta[] = [
  { id: "export", label: "Export", icon: FileDown },
  { id: "integrations", label: "Integrations", icon: Cloud },
  { id: "schedule", label: "Schedule", icon: Calendar },
  { id: "share", label: "Share", icon: Share2 },
  { id: "history", label: "History", icon: Clock },
];

interface ExportHubProps {
  expenses: Expense[];
  onClose: () => void;
}

export default function ExportHub({ expenses, onClose }: ExportHubProps) {
  const [activeTab, setActiveTab] = useState<Tab>("export");
  const [visible, setVisible] = useState(false);
  const [historyCount, setHistoryCount] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Slide in on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Move focus into the dialog on open; restore it to the trigger on close
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    return () => {
      previouslyFocused?.focus();
    };
  }, []);

  // Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Track history count for badge; re-reads on tab change since other tabs
  // write to the same localStorage-backed history log.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistoryCount(loadHistory().length);
  }, [activeTab]);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-300"
        style={{ opacity: visible ? 1 : 0 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Export & Share Hub"
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out"
        style={{ transform: visible ? "translateX(0)" : "translateX(100%)" }}
      >
        {/* ── Gradient header ───────────────────────────────── */}
        <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 px-5 pt-5 pb-0 shrink-0">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Zap size={13} className="text-indigo-300" />
                <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
                  Export &amp; Share Hub
                </span>
                <span className="text-xs font-bold bg-amber-400 text-amber-900 px-1.5 py-0.5 rounded-full leading-none">
                  PRO
                </span>
              </div>
              <h2 className="text-xl font-bold text-white leading-tight">
                Your Expense Data
              </h2>
              <p className="text-indigo-300 text-xs mt-0.5">
                {expenses.length} records · Export, sync, schedule &amp; share
              </p>
            </div>
            <button
              ref={closeButtonRef}
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Tab bar */}
          <div className="flex bg-black/20 rounded-t-xl overflow-hidden">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`relative flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-all ${
                    active
                      ? "bg-white text-indigo-700"
                      : "text-indigo-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                  {id === "history" && historyCount > 0 && !active && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-amber-400 text-amber-900 rounded-full text-[9px] font-bold flex items-center justify-center">
                      {historyCount > 9 ? "9+" : historyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Tab content ───────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50">
          {activeTab === "export" && (
            <ExportNowTab
              expenses={expenses}
              onExported={() => {
                setHistoryCount((n) => n + 1);
                setActiveTab("history");
              }}
            />
          )}
          {activeTab === "integrations" && (
            <IntegrationsTab />
          )}
          {activeTab === "schedule" && <ScheduleTab />}
          {activeTab === "share" && <ShareTab expenses={expenses} />}
          {activeTab === "history" && <HistoryTab />}
        </div>
      </div>
    </>
  );
}
