"use client";

import { useState } from "react";
import { useBenchmark } from "@/hooks/useBenchmark";
import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";

type ReportData = {
  title: string;
  generatedAt: string;
  recordCount: number;
  stats?: {
    metricType: string;
    average: number;
    variance: number;
    max: number;
    min: number;
  };
  trend?: {
    isAnomalous: boolean;
    recentAverage: number;
    historicalAverage: number;
  };
};

export function ReportGenerator() {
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
    userRecordIds,
    calculateStats,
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

  const [reports, setReports] = useState<ReportData[]>([]);
  const [selectedRecordIds, setSelectedRecordIds] = useState<bigint[]>([]);
  const [metricType, setMetricType] = useState<0 | 1 | 2 | 3>(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const metricOptions = [
    { value: 0, label: "CPU Usage" },
    { value: 1, label: "GPU Usage" },
    { value: 2, label: "CPU Cores" },
    { value: 3, label: "GPU Memory Usage" },
  ];

  const generateReport = async () => {
    if (selectedRecordIds.length === 0) {
      alert("Please select at least one record");
      return;
    }

    setIsGenerating(true);

    try {
      // Calculate statistics
      const stats = await calculateStats(selectedRecordIds, metricType);
      
      if (!stats) {
        setIsGenerating(false);
        return;
      }

      // Analyze trend (use first half as historical, second half as recent)
      let trend = null;
      if (selectedRecordIds.length >= 4) {
        const mid = Math.floor(selectedRecordIds.length / 2);
        const historical = selectedRecordIds.slice(0, mid);
        const recent = selectedRecordIds.slice(mid);
        
        trend = await analyzeTrend(recent, historical, metricType, 10); // 10% threshold
      }

      // Determine performance rating based on stats
      const getPerformanceRating = (avg: number): string => {
        if (avg >= 80) return "Excellent";
        if (avg >= 60) return "Good";
        if (avg >= 40) return "Fair";
        return "Needs Attention";
      };

      const rating = getPerformanceRating(stats.average);

      const report: ReportData = {
        title: `Performance Report - ${metricOptions[metricType].label}`,
        generatedAt: new Date().toISOString(),
        recordCount: selectedRecordIds.length,
        stats: {
          metricType: metricOptions[metricType].label,
          ...stats,
        },
        trend: trend || undefined,
      };

      setReports([report, ...reports]);
    } catch (error) {
      console.error("Failed to generate report:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const exportJSON = (report: ReportData) => {
    const dataStr = JSON.stringify(report, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `report-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isConnected) {
    return (
      <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-xl p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="text-2xl">⚠️</div>
          <p className="text-yellow-800 dark:text-yellow-200 font-medium">
            Please connect your wallet to generate reports.
          </p>
        </div>
      </div>
    );
  }

  if (fhevmStatus !== "ready") {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="animate-spin text-2xl">⏳</div>
          <p className="text-blue-800 dark:text-blue-200 font-medium">
            Initializing FHEVM... ({fhevmStatus})
          </p>
        </div>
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
        onClick={generateReport}
        disabled={isGenerating || selectedRecordIds.length === 0}
        className="w-full px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] disabled:hover:scale-100 flex items-center justify-center gap-3"
      >
        {isGenerating ? (
          <>
            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
            <span>Generating Report...</span>
          </>
        ) : (
          <>
            <span>📄</span>
            <span>Generate Report</span>
          </>
        )}
      </button>

      {reports.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Generated Reports
          </h3>
          {reports.map((report, index) => (
            <div key={index} className="group relative bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 hover:shadow-2xl transition-all duration-300">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="text-xl font-bold mb-2 text-slate-800 dark:text-slate-100">{report.title}</h4>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <span>📅</span>
                      <span>{new Date(report.generatedAt).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>📊</span>
                      <span>{report.recordCount} records analyzed</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => exportJSON(report)}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105 font-semibold text-sm flex items-center gap-2"
                >
                  <span>💾</span>
                  <span>Export JSON</span>
                </button>
              </div>

              {report.stats && (
                <div className="mb-6">
                  <h5 className="font-bold mb-4 text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <span className="text-xl">📊</span>
                    <span>Statistical Summary</span>
                  </h5>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Average", value: report.stats.average, gradient: "from-blue-500 to-cyan-500" },
                      { label: "Variance", value: report.stats.variance, gradient: "from-purple-500 to-pink-500" },
                      { label: "Maximum", value: report.stats.max, gradient: "from-green-500 to-emerald-500" },
                      { label: "Minimum", value: report.stats.min, gradient: "from-orange-500 to-red-500" },
                    ].map((stat, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-800 rounded-xl border border-slate-200 dark:border-slate-600"
                      >
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">{stat.label}</div>
                        <div className={`text-2xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                          {stat.value.toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {report.trend && (
                <div className="mb-6">
                  <h5 className="font-bold mb-4 text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <span className="text-xl">📈</span>
                    <span>Trend Analysis</span>
                  </h5>
                  <div className={`p-6 rounded-xl border-2 ${
                    report.trend.isAnomalous
                      ? "bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-300 dark:border-red-700"
                      : "bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-300 dark:border-green-700"
                  }`}>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">{report.trend.isAnomalous ? "⚠️" : "✅"}</span>
                      <div className="font-bold text-lg">
                        {report.trend.isAnomalous ? "Anomaly Detected" : "Normal Trend"}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg">
                        <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Recent Average</div>
                        <div className="text-lg font-bold">{report.trend.recentAverage.toFixed(2)}</div>
                      </div>
                      <div className="p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg">
                        <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Historical Average</div>
                        <div className="text-lg font-bold">{report.trend.historicalAverage.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                <h5 className="font-bold mb-3 text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <span className="text-xl">💡</span>
                  <span>Insights</span>
                </h5>
                <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Analysis based on {report.recordCount} encrypted performance records</span>
                  </li>
                  {report.stats && (
                    <li className="flex items-start gap-2">
                      <span>•</span>
                      <span>Average performance: {report.stats.average.toFixed(2)}</span>
                    </li>
                  )}
                  {report.trend && (
                    <li className="flex items-start gap-2">
                      <span>•</span>
                      <span>Trend: {report.trend.isAnomalous ? "Significant deviation detected" : "Performance within normal range"}</span>
                    </li>
                  )}
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>No raw data exposed - all analysis performed on encrypted values</span>
                  </li>
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

