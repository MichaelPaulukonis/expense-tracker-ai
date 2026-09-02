"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Calendar,
  CheckCircle,
  Clock,
} from "lucide-react";
import {
  ScheduledExport,
  ExportFrequency,
  ExportFormat,
  ExportDestination,
  EXPORT_TEMPLATES,
  loadSchedules,
  addSchedule,
  saveSchedules,
  computeNextRun,
} from "@/lib/cloudExportStore";

const FREQ_LABELS: Record<ExportFrequency, string> = {
  daily: "Every day at 8 am",
  weekly: "Every Monday at 8 am",
  monthly: "1st of each month",
};

const FREQ_BADGE: Record<ExportFrequency, string> = {
  daily: "bg-red-100 text-red-700",
  weekly: "bg-indigo-100 text-indigo-700",
  monthly: "bg-purple-100 text-purple-700",
};

export default function ScheduleTab() {
  const [schedules, setSchedules] = useState<ScheduledExport[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<ExportFrequency>("weekly");
  const [templateId, setTemplateId] = useState("monthly-summary");
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [destination, setDestination] = useState<ExportDestination>("local");
  const [email, setEmail] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSchedules(loadSchedules());
  }, []);

  function handleCreate() {
    if (!name.trim()) return;
    const newSchedule = addSchedule({
      name: name.trim(),
      frequency,
      format,
      templateId,
      destination,
      email: destination === "email" ? email : undefined,
      enabled: true,
      nextRun: computeNextRun(frequency),
    });
    setSchedules((prev) => [...prev, newSchedule]);
    // reset form
    setName("");
    setFrequency("weekly");
    setFormat("csv");
    setDestination("local");
    setEmail("");
    setShowForm(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function toggleSchedule(id: string) {
    const updated = schedules.map((s) =>
      s.id === id
        ? {
            ...s,
            enabled: !s.enabled,
            nextRun: !s.enabled ? computeNextRun(s.frequency) : s.nextRun,
          }
        : s
    );
    setSchedules(updated);
    saveSchedules(updated);
  }

  function deleteSchedule(id: string) {
    const updated = schedules.filter((s) => s.id !== id);
    setSchedules(updated);
    saveSchedules(updated);
  }

  return (
    <div className="p-5">
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Scheduled Exports
        </p>
        {saved && (
          <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <CheckCircle size={12} /> Schedule saved!
          </span>
        )}
      </div>

      {/* Empty state */}
      {schedules.length === 0 && !showForm && (
        <div className="border-2 border-dashed border-gray-200 rounded-xl py-12 text-center mb-4">
          <Calendar size={28} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">
            No scheduled exports
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Automate recurring exports on daily, weekly, or monthly cadences
          </p>
        </div>
      )}

      {/* Existing schedules */}
      {schedules.length > 0 && (
        <div className="space-y-2.5 mb-4">
          {schedules.map((s) => {
            const template = EXPORT_TEMPLATES.find((t) => t.id === s.templateId);
            return (
              <div
                key={s.id}
                className={`border rounded-xl p-4 transition-all ${
                  s.enabled
                    ? "border-indigo-200 bg-indigo-50/40"
                    : "border-gray-200 bg-white opacity-60"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">
                    {template?.emoji ?? "📤"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {s.name}
                      </p>
                      <span
                        className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${FREQ_BADGE[s.frequency]}`}
                      >
                        {s.frequency}
                      </span>
                      {s.enabled ? (
                        <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-medium">
                          Active
                        </span>
                      ) : (
                        <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full font-medium">
                          Paused
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock size={10} />
                      {FREQ_LABELS[s.frequency]} · {s.format.toUpperCase()}
                      {s.destination === "email" && s.email && (
                        <span> · to {s.email}</span>
                      )}
                    </p>
                    {s.enabled && (
                      <p className="text-xs text-indigo-600 mt-1">
                        Next run:{" "}
                        {new Date(s.nextRun).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>

                  {/* Toggle + delete */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => toggleSchedule(s.id)}
                      className="transition-colors"
                      title={s.enabled ? "Pause" : "Resume"}
                    >
                      {s.enabled ? (
                        <ToggleRight size={22} className="text-indigo-600" />
                      ) : (
                        <ToggleLeft size={22} className="text-gray-400" />
                      )}
                    </button>
                    <button
                      onClick={() => deleteSchedule(s.id)}
                      className="text-gray-300 hover:text-red-400 transition-colors p-0.5"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create form */}
      {showForm ? (
        <div className="border border-indigo-200 bg-indigo-50/30 rounded-xl p-4 space-y-4">
          <p className="text-sm font-semibold text-gray-800">
            New Scheduled Export
          </p>

          {/* Name */}
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Schedule name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekly finance backup"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
          </div>

          {/* Frequency + Format */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value as ExportFrequency)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">
                Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as ExportFormat)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
          </div>

          {/* Template */}
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Template
            </label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              {EXPORT_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.emoji} {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Delivery */}
          <div>
            <label className="text-xs text-gray-500 block mb-1.5">
              Delivery method
            </label>
            <div className="flex gap-2">
              {(["local", "email"] as ExportDestination[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDestination(d)}
                  className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-all ${
                    destination === d
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-gray-200 text-gray-500 hover:border-gray-300 bg-white"
                  }`}
                >
                  {d === "local" ? "⬇️ Download" : "📧 Email"}
                </button>
              ))}
            </div>
          </div>

          {destination === "email" && (
            <div>
              <label className="text-xs text-gray-500 block mb-1">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => setShowForm(false)}
              className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 font-medium transition-colors bg-white"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={
                !name.trim() ||
                (destination === "email" && !email.trim())
              }
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Create Schedule
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-indigo-300 text-indigo-600 rounded-xl text-sm font-medium hover:bg-indigo-50 transition-colors"
        >
          <Plus size={16} /> New Schedule
        </button>
      )}

      {/* Info callout */}
      <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-3">
        <p className="text-xs text-amber-700 font-medium mb-0.5">
          ℹ️ How scheduling works
        </p>
        <p className="text-xs text-amber-600 leading-relaxed">
          Schedules are stored locally. In production, exports would run
          server-side on the configured cadence, even when the app is closed.
        </p>
      </div>
    </div>
  );
}
