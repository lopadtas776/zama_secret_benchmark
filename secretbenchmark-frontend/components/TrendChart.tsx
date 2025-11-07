"use client";

import { useState } from "react";
import { useBenchmark } from "@/hooks/useBenchmark";
import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";

export function TrendChart() {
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
    isAnalyzing,
    isDecrypting,
    message,
    userRecordIds,
    analyzeTrend,
  } = useBenchmark({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [recentRecordIds, setRecentRecordIds] = useState<bigint[]>([]);
  const [historicalRecordIds, setHistoricalRecordIds] = useState<bigint[]>([]);
  const [metricType, setMetricType] = useState<0 | 1 | 2 | 3>(0);
  const [threshold, setThreshold] = useState<string>("10");
  const [trendResult, setTrendResult] = useState<{
    isAnomalous: boolean;
    recentAverage: number;
    historicalAverage: number;
  } | null>(null);

  const metricOptions = [
    { value: 0, label: "CPU Usage" },
    { value: 1, label: "GPU Usage" },
    { value: 2, label: "CPU Cores" },
    { value: 3, label: "GPU Memory Usage" },
  ];

  const handleAnalyze = async () => {
    if (recentRecordIds.length === 0 || historicalRecordIds.length === 0) {
      alert("Please select both recent and historical records");
      return;
    }

    const result = await analyzeTrend(
      recentRecordIds,
      historicalRecordIds,
      metricType,
      parseFloat(threshold)
    );
    if (result) {
      setTrendResult(result);
    }
  };

  if (!isConnected) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <p className="text-yellow-800 dark:text-yellow-200">
          Please connect your wallet to analyze trends.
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
            <span className="text-xl">⚡</span>
            <span>Threshold (%)</span>
          </label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl dark:bg-slate-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-900 transition-all duration-200 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="group">
          <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span className="text-xl">🆕</span>
            <span>Recent Records ({recentRecordIds.length})</span>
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
                      checked={recentRecordIds.includes(id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setRecentRecordIds([...recentRecordIds, id]);
                        } else {
                          setRecentRecordIds(recentRecordIds.filter((rid) => rid !== id));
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

        <div className="group">
          <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span className="text-xl">📜</span>
            <span>Historical Records ({historicalRecordIds.length})</span>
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
                      checked={historicalRecordIds.includes(id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setHistoricalRecordIds([...historicalRecordIds, id]);
                        } else {
                          setHistoricalRecordIds(historicalRecordIds.filter((rid) => rid !== id));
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
        onClick={handleAnalyze}
        disabled={isAnalyzing || recentRecordIds.length === 0 || historicalRecordIds.length === 0}
        className="w-full px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] disabled:hover:scale-100 flex items-center justify-center gap-3"
      >
        {isAnalyzing || isDecrypting ? (
          <>
            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
            <span>Analyzing & Decrypting...</span>
          </>
        ) : (
          <>
            <span>📈</span>
            <span>Analyze Trend</span>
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

      {trendResult && (
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700">
          <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Trend Analysis Results
          </h3>
          <div className="space-y-6">
            <div className={`p-6 rounded-xl border-2 shadow-lg ${
              trendResult.isAnomalous
                ? "bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-300 dark:border-red-700"
                : "bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-300 dark:border-green-700"
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{trendResult.isAnomalous ? "⚠️" : "✅"}</span>
                <div className="font-bold text-lg">
                  {trendResult.isAnomalous ? "Anomaly Detected" : "Normal Trend"}
                </div>
              </div>
              <div className="text-sm text-slate-700 dark:text-slate-300">
                {trendResult.isAnomalous
                  ? "The recent performance shows significant deviation from historical baseline."
                  : "The recent performance is within normal range compared to historical data."}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-700">
                <div className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">Recent Average</div>
                <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {trendResult.recentAverage.toFixed(2)}
                </div>
              </div>
              <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-purple-200 dark:border-purple-700">
                <div className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">Historical Average</div>
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {trendResult.historicalAverage.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

