"use client";

import { useState, useMemo } from "react";
import { useBenchmark } from "@/hooks/useBenchmark";
import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";

export function AnalyticsDashboard() {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    isConnected,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: isConnected,
  });

  const {
    isCalculating,
    isDecrypting,
    message,
    userRecordIds,
    calculateStats,
  } = useBenchmark({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [selectedRecordIds, setSelectedRecordIds] = useState<bigint[]>([]);
  const [metricType, setMetricType] = useState<0 | 1 | 2 | 3>(0);
  const [stats, setStats] = useState<{
    average: number;
    variance: number;
    max: number;
    min: number;
  } | null>(null);

  const metricOptions = [
    { value: 0, label: "CPU Usage" },
    { value: 1, label: "GPU Usage" },
    { value: 2, label: "CPU Cores" },
    { value: 3, label: "GPU Memory Usage" },
  ];

  const handleCalculate = async () => {
    if (selectedRecordIds.length === 0) {
      alert("Please select at least one record");
      return;
    }

    const result = await calculateStats(selectedRecordIds, metricType);
    if (result) {
      setStats(result);
    }
  };

  if (!isConnected) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <p className="text-yellow-800 dark:text-yellow-200">
          Please connect your wallet to view analytics.
        </p>
      </div>
    );
  }

  if (fhevmStatus !== "ready") {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-blue-800 dark:text-blue-200">
          Initializing FHEVM... ({fhevmStatus})
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="group">
          <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span className="text-xl">📊</span>
            <span>Metric Type</span>
          </label>
          <select
            value={metricType}
            onChange={(e) => setMetricType(Number(e.target.value) as 0 | 1 | 2 | 3)}
            className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl dark:bg-slate-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-900 transition-all duration-200 outline-none"
          >
            {metricOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="group">
          <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span className="text-xl">📋</span>
            <span>Selected Records ({selectedRecordIds.length} / {userRecordIds.length})</span>
          </label>
          <div className="max-h-48 overflow-y-auto border-2 border-slate-300 dark:border-slate-600 rounded-xl p-4 dark:bg-slate-800 bg-slate-50 dark:bg-slate-800/50">
            {userRecordIds.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No records available</p>
            ) : (
              <div className="space-y-2">
                {userRecordIds.map((id) => (
                  <label key={id.toString()} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedRecordIds.includes(id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedRecordIds([...selectedRecordIds, id]);
                        } else {
                          setSelectedRecordIds(selectedRecordIds.filter((rid) => rid !== id));
                        }
                      }}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm font-mono text-slate-700 dark:text-slate-300">Record #{id.toString()}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleCalculate}
        disabled={isCalculating || selectedRecordIds.length === 0}
        className="w-full px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] disabled:hover:scale-100 flex items-center justify-center gap-3"
      >
        {isCalculating || isDecrypting ? (
          <>
            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
            <span>Calculating & Decrypting...</span>
          </>
        ) : (
          <>
            <span>📊</span>
            <span>Calculate Statistics</span>
          </>
        )}
      </button>

      {message && (
        <div className={`p-4 rounded-xl border-2 shadow-lg ${
          message.includes("success") || message.includes("completed")
            ? "bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200"
            : message.includes("failed") || message.includes("error")
            ? "bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200"
            : "bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200"
        }`}>
          <div className="flex items-center gap-2">
            {message.includes("success") || message.includes("completed") ? (
              <span className="text-xl">✅</span>
            ) : message.includes("failed") || message.includes("error") ? (
              <span className="text-xl">❌</span>
            ) : (
              <span className="text-xl animate-spin">⏳</span>
            )}
            <p className="font-medium">{message}</p>
          </div>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: "Average", value: stats.average, icon: "📊", gradient: "from-blue-500 to-cyan-500" },
            { label: "Variance", value: stats.variance, icon: "📈", gradient: "from-purple-500 to-pink-500" },
            { label: "Maximum", value: stats.max, icon: "⬆️", gradient: "from-green-500 to-emerald-500" },
            { label: "Minimum", value: stats.min, icon: "⬇️", gradient: "from-orange-500 to-red-500" },
          ].map((stat, index) => (
            <div
              key={index}
              className="group relative bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-slate-200 dark:border-slate-700"
            >
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
              <div className="relative">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{stat.icon}</span>
                  <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">{stat.label}</div>
                </div>
                <div className={`text-3xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                  {stat.value.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

