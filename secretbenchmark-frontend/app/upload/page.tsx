"use client";

import { UploadForm } from "@/components/UploadForm";

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Upload Performance Data
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              Securely encrypt and upload your CPU/GPU performance metrics
            </p>
          </div>
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700">
            <UploadForm />
          </div>
        </div>
      </div>
    </div>
  );
}

