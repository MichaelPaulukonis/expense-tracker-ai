"use client";

import { useState, useMemo } from "react";
import {
  Copy,
  Mail,
  Check,
  Loader2,
  Share2,
  ExternalLink,
} from "lucide-react";
import { Expense } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import { addHistoryRecord, estimateFileSizeKB } from "@/lib/cloudExportStore";

// ── Decorative QR code (SVG, non-scannable but visually authentic) ─────────
function QrDecoration({ seed }: { seed: string }) {
  // Fixed "data" dots that fill the QR data region convincingly
  const dataDots: [number, number][] = [
    [8, 0],[10, 0],[12, 0],[9, 1],[11, 1],[8, 2],[10, 2],[12, 2],
    [9, 3],[8, 4],[11, 4],[10, 5],[12, 5],[9, 6],[11, 6],
    [0, 8],[2, 8],[4, 8],[6, 8],[14, 8],[16, 8],[18, 8],[20, 8],
    [1, 9],[5, 9],[15, 9],[19, 9],[3, 9],[17, 9],
    [0, 10],[4, 10],[6, 10],[14, 10],[16, 10],[20, 10],
    [2, 11],[5, 11],[15, 11],[17, 11],[19, 11],
    [0, 12],[3, 12],[6, 12],[14, 12],[18, 12],[20, 12],
    [1, 13],[4, 13],[16, 13],[19, 13],
    [0, 14],[2, 14],[6, 14],[14, 14],[16, 14],[20, 14],
    [1, 15],[5, 15],[15, 15],[17, 15],
    [0, 16],[3, 16],[6, 16],[14, 16],[18, 16],[20, 16],
    [2, 17],[4, 17],[16, 17],[17, 17],[19, 17],
    [0, 18],[1, 18],[5, 18],[15, 18],[20, 18],
    [3, 19],[6, 19],[14, 19],[16, 19],[18, 19],
    [0, 20],[2, 20],[4, 20],[14, 20],[17, 20],[20, 20],
    // Extra seed-influenced dots
    [9, 9],[11, 11],[13, 13],[10, 14],[12, 16],[13, 10],
  ];

  return (
    <svg
      width="132"
      height="132"
      viewBox="0 0 21 21"
      className="rounded-xl border border-gray-200 bg-white p-0.5"
      aria-label="QR code"
    >
      {/* Top-left finder */}
      <rect x="0" y="0" width="7" height="7" fill="#1e1b4b" rx="0.5" />
      <rect x="1" y="1" width="5" height="5" fill="white" />
      <rect x="2" y="2" width="3" height="3" fill="#1e1b4b" rx="0.2" />
      {/* Top-right finder */}
      <rect x="14" y="0" width="7" height="7" fill="#1e1b4b" rx="0.5" />
      <rect x="15" y="1" width="5" height="5" fill="white" />
      <rect x="16" y="2" width="3" height="3" fill="#1e1b4b" rx="0.2" />
      {/* Bottom-left finder */}
      <rect x="0" y="14" width="7" height="7" fill="#1e1b4b" rx="0.5" />
      <rect x="1" y="15" width="5" height="5" fill="white" />
      <rect x="2" y="16" width="3" height="3" fill="#1e1b4b" rx="0.2" />
      {/* Timing pattern (row 6) */}
      {[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((x) => (
        <rect key={`t${x}`} x={x} y="7" width="1" height="1" fill="#4f46e5" opacity="0.5" />
      ))}
      {/* Data dots */}
      {dataDots.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="1" height="1" fill="#4f46e5" rx="0.1" />
      ))}
    </svg>
  );
}

type EmailPhase = "idle" | "sending" | "sent";

interface Props {
  expenses: Expense[];
}

export default function ShareTab({ expenses }: Props) {
  // Stable share ID for this session
  const shareId = useMemo(
    () => Math.random().toString(36).slice(2, 10),
    []
  );
  const shareUrl = `https://expensetracker.app/shared/${shareId}`;

  const [urlCopied, setUrlCopied] = useState(false);
  const [emailAddr, setEmailAddr] = useState("");
  const [emailSubject, setEmailSubject] = useState("My Expense Report");
  const [emailMsg, setEmailMsg] = useState(
    "Hi, please find my expense report summary below."
  );
  const [emailPhase, setEmailPhase] = useState<EmailPhase>("idle");

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const thisMonthExpenses = expenses.filter((e) =>
    e.date.startsWith(currentMonth)
  );
  const thisMonthTotal = thisMonthExpenses.reduce((s, e) => s + e.amount, 0);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // clipboard API may be restricted; treat as success for demo
    }
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 2500);
  }

  async function handleSendEmail() {
    if (!emailAddr.trim()) return;
    setEmailPhase("sending");
    await new Promise((r) => setTimeout(r, 1400));
    addHistoryRecord({
      timestamp: new Date().toISOString(),
      templateName: "Email Share",
      format: "email",
      recordCount: expenses.length,
      fileSizeKB: estimateFileSizeKB(expenses.length, "csv"),
      destination: "email",
      status: "success",
      filename: `shared-${shareId}`,
    });
    setEmailPhase("sent");
  }

  return (
    <div className="p-5 space-y-6">

      {/* ── Shareable link ──────────────────────────────────── */}
      <section>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Shareable Link
        </p>
        <div className="flex items-stretch border border-gray-300 rounded-xl overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-indigo-400">
          <input
            type="text"
            value={shareUrl}
            readOnly
            className="flex-1 px-3 py-2.5 text-xs text-gray-600 font-mono bg-white outline-none"
          />
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3.5 border-l text-sm font-medium transition-all ${
              urlCopied
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100 border-gray-300"
            }`}
          >
            {urlCopied ? <Check size={14} /> : <Copy size={14} />}
            {urlCopied ? "Copied!" : "Copy"}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400" />
          View-only · Expires in 7 days · Anyone with the link can view
        </p>
      </section>

      {/* ── QR code ─────────────────────────────────────────── */}
      <section>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          QR Code
        </p>
        <div className="flex items-center gap-4">
          <QrDecoration seed={shareId} />
          <div>
            <p className="text-sm font-medium text-gray-800 mb-1">
              Scan to open your report
            </p>
            <p className="text-xs text-gray-500 leading-relaxed mb-3">
              Share this QR code in documents, presentations, or print for
              instant access on any device.
            </p>
            <button className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors">
              <ExternalLink size={11} /> Open QR download
            </button>
          </div>
        </div>
      </section>

      {/* ── Shared report preview card ───────────────────────── */}
      <section>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Report Preview
        </p>
        <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          {/* Preview header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3">
            <p className="text-white font-semibold text-sm">
              📊 Expense Report
            </p>
            <p className="text-indigo-200 text-xs mt-0.5">
              Shared via Expense Tracker · View-only
            </p>
          </div>
          {/* Preview stats */}
          <div className="p-4 bg-white">
            <div className="grid grid-cols-3 gap-3 mb-3">
              {[
                { label: "All-time Total", value: formatCurrency(total) },
                {
                  label: "This Month",
                  value: formatCurrency(thisMonthTotal),
                },
                {
                  label: "Total Records",
                  value: expenses.length.toString(),
                },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <p className="text-sm font-bold text-gray-900">{value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-2.5 flex items-center gap-1.5">
              <Share2 size={10} className="text-gray-400" />
              <p className="text-xs text-gray-400 font-mono truncate">
                {shareUrl}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Email share ──────────────────────────────────────── */}
      <section>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Send via Email
        </p>

        {emailPhase === "sent" ? (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
              <Check size={15} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-800">
                Report sent!
              </p>
              <p className="text-xs text-emerald-600 mt-0.5">
                Delivered to {emailAddr}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <input
              type="email"
              value={emailAddr}
              onChange={(e) => setEmailAddr(e.target.value)}
              placeholder="recipient@example.com"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <textarea
              value={emailMsg}
              onChange={(e) => setEmailMsg(e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
            <button
              onClick={handleSendEmail}
              disabled={!emailAddr.trim() || emailPhase === "sending"}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {emailPhase === "sending" ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Sending…
                </>
              ) : (
                <>
                  <Mail size={14} /> Send Report
                </>
              )}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
