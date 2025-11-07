"use client";

import { useState } from "react";
import { useBenchmark } from "@/hooks/useBenchmark";
import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";

export function UploadForm() {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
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
    isSubmitting,
    message,
    submitBenchmark,
  } = useBenchmark({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [formData, setFormData] = useState({
    cpuUsage: "",
    gpuUsage: "",
    cpuCores: "",
    gpuMemoryUsage: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      alert("Please connect your wallet first");
      return;
    }

    const data = {
      cpuUsage: parseFloat(formData.cpuUsage),
      gpuUsage: parseFloat(formData.gpuUsage),
      cpuCores: parseInt(formData.cpuCores),
      gpuMemoryUsage: parseFloat(formData.gpuMemoryUsage),
      timestamp: Math.floor(Date.now() / 1000),
    };

    // Validate
    if (
      isNaN(data.cpuUsage) || data.cpuUsage < 0 || data.cpuUsage > 100 ||
      isNaN(data.gpuUsage) || data.gpuUsage < 0 || data.gpuUsage > 100 ||
      isNaN(data.cpuCores) || data.cpuCores < 1 ||
      isNaN(data.gpuMemoryUsage) || data.gpuMemoryUsage < 0 || data.gpuMemoryUsage > 100
    ) {
      alert("Please enter valid values");
      return;
    }

    await submitBenchmark(data);

    // Reset form
    setFormData({
      cpuUsage: "",
      gpuUsage: "",
      cpuCores: "",
      gpuMemoryUsage: "",
    });
  };

  if (!isConnected) {
    return (
      <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-xl p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="text-2xl">⚠️</div>
          <p className="text-yellow-800 dark:text-yellow-200 font-medium">
            Please connect your wallet to upload performance data.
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
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { key: "cpuUsage", label: "CPU Usage", unit: "%", icon: "🖥️", min: 0, max: 100, step: 0.1 },
          { key: "gpuUsage", label: "GPU Usage", unit: "%", icon: "🎮", min: 0, max: 100, step: 0.1 },
          { key: "cpuCores", label: "CPU Cores", unit: "", icon: "⚙️", min: 1, step: 1 },
          { key: "gpuMemoryUsage", label: "GPU Memory Usage", unit: "%", icon: "💾", min: 0, max: 100, step: 0.1 },
        ].map((field) => (
          <div key={field.key} className="group">
            <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <span className="text-xl">{field.icon}</span>
              <span>{field.label} {field.unit && `(${field.unit})`}</span>
            </label>
            <input
              type="number"
              min={field.min}
              max={field.max}
              step={field.step}
              value={formData[field.key as keyof typeof formData]}
              onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl dark:bg-slate-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-900 transition-all duration-200 outline-none"
              required
            />
          </div>
        ))}
      </div>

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

      <button
        type="submit"
        disabled={isSubmitting}
        className="group w-full px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] disabled:hover:scale-100 flex items-center justify-center gap-3"
      >
        {isSubmitting ? (
          <>
            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
            <span>Encrypting & Uploading...</span>
          </>
        ) : (
          <>
            <span>🔒</span>
            <span>Encrypt & Upload</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </>
        )}
      </button>
    </form>
  );
}

