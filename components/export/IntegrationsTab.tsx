"use client";

import { useState } from "react";
import {
  CheckCircle,
  Loader2,
  RefreshCw,
  ExternalLink,
  Unplug,
  Plug,
} from "lucide-react";
import { Expense } from "@/types/expense";
import {
  IntegrationId,
  IntegrationStatus,
  INTEGRATION_META,
  ALL_INTEGRATION_IDS,
  getIntegration,
  saveIntegration,
} from "@/lib/cloudExportStore";

interface Props {
  expenses: Expense[];
}

export default function IntegrationsTab({ expenses }: Props) {
  const [integrations, setIntegrations] = useState<
    Record<IntegrationId, IntegrationStatus>
  >(() =>
    Object.fromEntries(
      ALL_INTEGRATION_IDS.map((id) => [id, getIntegration(id)])
    ) as Record<IntegrationId, IntegrationStatus>
  );
  const [connecting, setConnecting] = useState<IntegrationId | null>(null);
  const [connectStep, setConnectStep] = useState(0);
  const [syncing, setSyncing] = useState<IntegrationId | null>(null);
  const [syncSuccess, setSyncSuccess] = useState<IntegrationId | null>(null);

  async function handleConnect(id: IntegrationId) {
    const meta = INTEGRATION_META[id];
    setConnecting(id);
    for (let i = 0; i < meta.connectSteps.length; i++) {
      setConnectStep(i);
      await new Promise((r) => setTimeout(r, 650));
    }
    const updated: IntegrationStatus = {
      id,
      connected: true,
      account: meta.fakeAccount,
      connectedAt: new Date().toISOString(),
      lastSync: new Date().toISOString(),
    };
    saveIntegration(updated);
    setIntegrations((prev) => ({ ...prev, [id]: updated }));
    setConnecting(null);
    setConnectStep(0);
  }

  async function handleDisconnect(id: IntegrationId) {
    const updated: IntegrationStatus = { id, connected: false };
    saveIntegration(updated);
    setIntegrations((prev) => ({ ...prev, [id]: updated }));
  }

  async function handleSync(id: IntegrationId) {
    setSyncing(id);
    await new Promise((r) => setTimeout(r, 1200));
    const updated: IntegrationStatus = {
      ...integrations[id],
      lastSync: new Date().toISOString(),
    };
    saveIntegration(updated);
    setIntegrations((prev) => ({ ...prev, [id]: updated }));
    setSyncing(null);
    setSyncSuccess(id);
    setTimeout(() => setSyncSuccess(null), 2000);
  }

  const connectedCount = ALL_INTEGRATION_IDS.filter(
    (id) => integrations[id].connected
  ).length;

  return (
    <div className="p-5">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Cloud Integrations
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {connectedCount} of {ALL_INTEGRATION_IDS.length} connected
          </p>
        </div>
        {/* Connection dot strip */}
        <div className="flex gap-1.5 items-center">
          {ALL_INTEGRATION_IDS.map((id) => (
            <div
              key={id}
              title={INTEGRATION_META[id].name}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                integrations[id].connected ? "bg-emerald-400" : "bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Integration cards */}
      <div className="space-y-2.5">
        {ALL_INTEGRATION_IDS.map((id) => {
          const meta = INTEGRATION_META[id];
          const status = integrations[id];
          const isConnecting = connecting === id;
          const isSyncing = syncing === id;
          const justSynced = syncSuccess === id;
          const connected = status.connected;

          return (
            <div
              key={id}
              className={`border rounded-xl p-4 transition-all ${
                connected
                  ? `${meta.accentBorder} ${meta.accentBg}`
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl shrink-0 mt-0.5">{meta.emoji}</span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <p className="text-sm font-semibold text-gray-900">
                      {meta.name}
                    </p>
                    {connected && (
                      <span
                        className={`flex items-center gap-0.5 text-xs font-medium ${meta.accentText}`}
                      >
                        <CheckCircle size={10} /> Connected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">
                    {connected ? status.account : meta.description}
                  </p>

                  {/* Last sync line */}
                  {connected && status.lastSync && (
                    <p className="text-xs text-gray-400 mt-1">
                      {justSynced ? (
                        <span className="text-emerald-600 font-medium">
                          ✓ Synced just now
                        </span>
                      ) : (
                        <>
                          Last sync:{" "}
                          {new Date(status.lastSync).toLocaleTimeString(
                            "en-US",
                            { hour: "2-digit", minute: "2-digit" }
                          )}
                        </>
                      )}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {connected && (
                    <>
                      <button
                        onClick={() => handleSync(id)}
                        disabled={isSyncing}
                        title="Sync now"
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-white/60 rounded-lg transition-colors"
                      >
                        <RefreshCw
                          size={13}
                          className={isSyncing ? "animate-spin" : ""}
                        />
                      </button>
                      <button
                        title="Open in service"
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-white/60 rounded-lg transition-colors"
                      >
                        <ExternalLink size={13} />
                      </button>
                    </>
                  )}

                  {isConnecting ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-indigo-200 rounded-lg shadow-sm">
                      <Loader2
                        size={11}
                        className="animate-spin text-indigo-500"
                      />
                      <span className="text-xs text-indigo-700 whitespace-nowrap max-w-[120px] truncate">
                        {meta.connectSteps[connectStep] ?? "Connecting…"}
                      </span>
                    </div>
                  ) : connected ? (
                    <button
                      onClick={() => handleDisconnect(id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 border border-red-200 rounded-lg font-medium transition-colors"
                    >
                      <Unplug size={11} /> Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={() => handleConnect(id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <Plug size={11} /> Connect
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="mt-5 bg-white border border-gray-200 rounded-xl p-3">
        <p className="text-xs text-gray-500 leading-relaxed">
          <span className="font-medium text-gray-700">
            Integration simulation:
          </span>{" "}
          Connect states are saved locally. In production, OAuth flows and
          real-time sync would be handled server-side with your actual accounts.
        </p>
      </div>
    </div>
  );
}
