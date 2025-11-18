"use client";

import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";

export function WalletConnect() {
  const { isConnected, accounts, chainId, connect, error } = useMetaMaskEthersSigner();

  if (isConnected && accounts && accounts.length > 0) {
    const shortAddress = `${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`;
    const chainName = chainId === 31337 ? "Localhost" : chainId === 11155111 ? "Sepolia" : `Chain ${chainId}`;
    
    return (
      <div className="flex items-center gap-3">
        <div className="px-3 py-1.5 bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 rounded-lg border border-indigo-200 dark:border-indigo-700">
          <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">{chainName}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-lg">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm font-mono font-semibold">{shortAddress}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {error && (
        <div className="px-3 py-1.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <span className="text-xs text-red-600 dark:text-red-400 font-medium">
            {error.message}
          </span>
        </div>
      )}
      <button
        onClick={connect}
        className="group px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <span>Connect Wallet</span>
      </button>
    </div>
  );
}

