"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="inline-block mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur-2xl opacity-30 animate-pulse"></div>
              <h1 className="relative text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                SecretBenchmark
              </h1>
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-semibold text-slate-700 dark:text-slate-200 mb-4">
            Private CPU/GPU Performance Analytics
          </p>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto mb-12 leading-relaxed">
            Privacy-preserving performance analytics using Fully Homomorphic Encryption.
            <br />
            <span className="font-medium text-indigo-600 dark:text-indigo-400">
              Your data stays encrypted, even during analysis.
            </span>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/upload"
              className="group px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              <span>Get Started</span>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/analytics"
              className="px-8 py-4 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400 rounded-xl font-semibold hover:bg-indigo-50 dark:hover:bg-slate-800 transition-all duration-300 hover:scale-105"
            >
              View Analytics
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          {[
            {
              icon: "🔒",
              title: "Encrypted Upload",
              description: "Upload performance data with end-to-end encryption",
              gradient: "from-blue-500 to-cyan-500",
            },
            {
              icon: "📊",
              title: "Private Statistics",
              description: "Calculate averages and variance without decrypting data",
              gradient: "from-purple-500 to-pink-500",
            },
            {
              icon: "📈",
              title: "Trend Analysis",
              description: "Detect anomalies and trends in encrypted data",
              gradient: "from-indigo-500 to-purple-500",
            },
            {
              icon: "📄",
              title: "Secure Reports",
              description: "Generate reports without exposing raw data",
              gradient: "from-pink-500 to-rose-500",
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="group relative bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-slate-200 dark:border-slate-700"
            >
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br ${feature.gradient} mb-4 text-3xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-800 dark:text-slate-100">
                {feature.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {feature.description}
              </p>
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: "Encryption", value: "100%", desc: "End-to-end" },
            { label: "Privacy", value: "Zero", desc: "Data exposure" },
            { label: "Analysis", value: "Real-time", desc: "On encrypted data" },
            { label: "Security", value: "FHE", desc: "Fully homomorphic" },
          ].map((stat, index) => (
            <div
              key={index}
              className="text-center p-6 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                {stat.value}
              </div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {stat.label}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {stat.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

