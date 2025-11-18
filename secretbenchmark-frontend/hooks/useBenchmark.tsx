"use client";

import { ethers } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { SecretBenchmarkAddresses } from "@/abi/SecretBenchmarkAddresses";
import { SecretBenchmarkABI } from "@/abi/SecretBenchmarkABI";

type BenchmarkData = {
  cpuUsage: number; // 0-100, will be multiplied by 100
  gpuUsage: number; // 0-100, will be multiplied by 100
  cpuCores: number;
  gpuMemoryUsage: number; // 0-100, will be multiplied by 100
  timestamp: number;
};

type SecretBenchmarkInfoType = {
  abi: typeof SecretBenchmarkABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

function getSecretBenchmarkByChainId(
  chainId: number | undefined
): SecretBenchmarkInfoType {
  if (!chainId) {
    return { abi: SecretBenchmarkABI.abi };
  }

  const entry =
    SecretBenchmarkAddresses[chainId.toString() as keyof typeof SecretBenchmarkAddresses];

  if (!entry || !("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: SecretBenchmarkABI.abi, chainId };
  }

  return {
    address: entry.address as `0x${string}` | undefined,
    chainId: entry.chainId ?? chainId,
    chainName: entry.chainName,
    abi: SecretBenchmarkABI.abi,
  };
}

export const useBenchmark = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: React.RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: React.RefObject<
    (ethersSigner: ethers.JsonRpcSigner | undefined) => boolean
  >;
}) => {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = parameters;

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [userRecordIds, setUserRecordIds] = useState<bigint[]>([]);

  const secretBenchmarkRef = useRef<SecretBenchmarkInfoType | undefined>(undefined);

  const secretBenchmark = useMemo(() => {
    const c = getSecretBenchmarkByChainId(chainId);
    secretBenchmarkRef.current = c;
    if (!c.address) {
      setMessage(`SecretBenchmark deployment not found for chainId=${chainId}.`);
    }
    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!secretBenchmark) {
      return undefined;
    }
    return Boolean(secretBenchmark.address) && secretBenchmark.address !== ethers.ZeroAddress;
  }, [secretBenchmark]);

  // Submit benchmark data
  const submitBenchmark = useCallback(
    async (data: BenchmarkData) => {
      if (!secretBenchmark.address || !instance || !ethersSigner) {
        setMessage("Cannot submit: missing contract address, FHEVM instance, or signer");
        return;
      }

      setIsSubmitting(true);
      setMessage("Encrypting data...");

      try {
        const thisChainId = chainId;
        const thisAddress = secretBenchmark.address;
        const thisSigner = ethersSigner;

        const isStale = () =>
          thisAddress !== secretBenchmarkRef.current?.address ||
          !sameChain.current?.(thisChainId) ||
          !sameSigner.current?.(thisSigner);

        await new Promise((resolve) => setTimeout(resolve, 100));

        const input = instance.createEncryptedInput(
          thisAddress,
          thisSigner.address
        );

        // Convert percentages to integers (0-100 -> 0-10000)
        input.add32(Math.round(data.cpuUsage * 100));
        input.add32(Math.round(data.gpuUsage * 100));
        input.add32(data.cpuCores);
        input.add32(Math.round(data.gpuMemoryUsage * 100));

        const enc = await input.encrypt();

        if (isStale()) {
          setMessage("Ignore submit");
          return;
        }

        setMessage("Submitting to contract...");

        const contract = new ethers.Contract(
          thisAddress,
          secretBenchmark.abi,
          thisSigner
        );

        const tx = await contract.submitBenchmark(
          enc.handles[0], // cpuUsage
          enc.handles[1], // gpuUsage
          enc.handles[2], // cpuCores
          enc.handles[3], // gpuMemoryUsage
          enc.inputProof,
          data.timestamp
        );

        setMessage(`Waiting for tx: ${tx.hash}...`);

        const receipt = await tx.wait();

        if (isStale()) {
          setMessage("Ignore submit");
          return;
        }

        setMessage(`Submitted successfully! Status: ${receipt?.status}`);
        
        // Refresh user records
        if (ethersReadonlyProvider && thisSigner.address) {
          const readContract = new ethers.Contract(
            thisAddress,
            secretBenchmark.abi,
            ethersReadonlyProvider
          );
          const recordIds = await readContract.getUserRecordIds(thisSigner.address);
          setUserRecordIds(recordIds.map((id: bigint) => BigInt(id)));
        }
      } catch (error) {
        setMessage(`Submit failed: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        setIsSubmitting(false);
      }
    },
    [secretBenchmark, instance, ethersSigner, chainId, ethersReadonlyProvider, sameChain, sameSigner]
  );

  // Get user record IDs
  const refreshUserRecords = useCallback(async () => {
    if (!secretBenchmark.address || !ethersReadonlyProvider || !ethersSigner) {
      return;
    }

    try {
      const contract = new ethers.Contract(
        secretBenchmark.address,
        secretBenchmark.abi,
        ethersReadonlyProvider
      );
      const recordIds = await contract.getUserRecordIds(await ethersSigner.getAddress());
      setUserRecordIds(recordIds.map((id: bigint) => BigInt(id)));
    } catch (error) {
      console.error("Failed to fetch user records:", error);
    }
  }, [secretBenchmark, ethersReadonlyProvider, ethersSigner]);

  useEffect(() => {
    if (isDeployed && ethersSigner) {
      refreshUserRecords();
    }
  }, [isDeployed, ethersSigner, refreshUserRecords]);

  // Calculate statistics
  const calculateStats = useCallback(
    async (recordIds: bigint[], metricType: 0 | 1 | 2 | 3) => {
      if (!secretBenchmark.address || !instance || !ethersSigner) {
        setMessage("Cannot calculate stats: missing contract address, FHEVM instance, or signer");
        return null;
      }

      setIsCalculating(true);
      setMessage("Calculating statistics...");

      try {
        const thisAddress = secretBenchmark.address;
        const thisSigner = ethersSigner;
        const thisChainId = chainId;

        const contract = new ethers.Contract(
          thisAddress,
          secretBenchmark.abi,
          thisSigner
        );

        const tx = await contract.calculateStats(
          recordIds.map(id => id.toString()),
          metricType
        );
        await tx.wait();

        // Get stats after transaction
        const stats = await contract.calculateStats.staticCall(
          recordIds.map(id => id.toString()),
          metricType
        );

        setMessage("Statistics calculated. Decrypting...");

        // Decrypt results - always create new signature (no cache)
        const { publicKey, privateKey } = instance.generateKeypair();
        const sig = await FhevmDecryptionSignature.new(
          instance,
          [thisAddress],
          publicKey,
          privateKey,
          thisSigner
        );

        if (!sig) {
          setMessage("Unable to build decryption signature");
          return null;
        }

        setIsDecrypting(true);

        const decrypted = await instance.userDecrypt(
          [
            { handle: stats.average, contractAddress: thisAddress },
            { handle: stats.variance, contractAddress: thisAddress },
            { handle: stats.max, contractAddress: thisAddress },
            { handle: stats.min, contractAddress: thisAddress },
          ],
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );

        setIsDecrypting(false);

        // CPU Cores (metricType 2) is absolute value, don't divide by 100
        // Other metrics are percentages (0-100), stored as 0-10000, so divide by 100
        const divisor = metricType === 2 ? 1 : 100;

        return {
          average: Number(decrypted[stats.average]) / divisor,
          variance: Number(decrypted[stats.variance]) / divisor,
          max: Number(decrypted[stats.max]) / divisor,
          min: Number(decrypted[stats.min]) / divisor,
        };
      } catch (error) {
        setMessage(`Calculate stats failed: ${error instanceof Error ? error.message : String(error)}`);
        return null;
      } finally {
        setIsCalculating(false);
        setIsDecrypting(false);
      }
    },
    [secretBenchmark, instance, ethersSigner, chainId]
  );

  // Analyze trend
  const analyzeTrend = useCallback(
    async (
      recentRecordIds: bigint[],
      historicalRecordIds: bigint[],
      metricType: 0 | 1 | 2 | 3,
      threshold: number
    ) => {
      if (!secretBenchmark.address || !instance || !ethersSigner) {
        setMessage("Cannot analyze trend: missing contract address, FHEVM instance, or signer");
        return null;
      }

      setIsAnalyzing(true);
      setMessage("Analyzing trend...");

      try {
        const thisAddress = secretBenchmark.address;
        const thisSigner = ethersSigner;
        const thisChainId = chainId;

        const input = instance.createEncryptedInput(
          thisAddress,
          thisSigner.address
        );
        input.add32(Math.round(threshold * 100));

        const encThreshold = await input.encrypt();

        const contract = new ethers.Contract(
          thisAddress,
          secretBenchmark.abi,
          thisSigner
        );

        const tx = await contract.analyzeTrend(
          recentRecordIds.map(id => id.toString()),
          historicalRecordIds.map(id => id.toString()),
          metricType,
          encThreshold.handles[0],
          encThreshold.inputProof
        );
        await tx.wait();

        const trend = await contract.analyzeTrend.staticCall(
          recentRecordIds.map(id => id.toString()),
          historicalRecordIds.map(id => id.toString()),
          metricType,
          encThreshold.handles[0],
          encThreshold.inputProof
        );

        setMessage("Trend analyzed. Decrypting...");

        // Decrypt results - always create new signature (no cache)
        const { publicKey, privateKey } = instance.generateKeypair();
        const sig = await FhevmDecryptionSignature.new(
          instance,
          [thisAddress],
          publicKey,
          privateKey,
          thisSigner
        );

        if (!sig) {
          setMessage("Unable to build decryption signature");
          return null;
        }

        setIsDecrypting(true);

        const decrypted = await instance.userDecrypt(
          [
            { handle: trend.recentAverage, contractAddress: thisAddress },
            { handle: trend.historicalAverage, contractAddress: thisAddress },
            { handle: trend.isAnomalous, contractAddress: thisAddress },
          ],
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );

        setIsDecrypting(false);

        // CPU Cores (metricType 2) is absolute value, don't divide by 100
        // Other metrics are percentages (0-100), stored as 0-10000, so divide by 100
        const divisor = metricType === 2 ? 1 : 100;

        return {
          isAnomalous: Boolean(decrypted[trend.isAnomalous]),
          recentAverage: Number(decrypted[trend.recentAverage]) / divisor,
          historicalAverage: Number(decrypted[trend.historicalAverage]) / divisor,
        };
      } catch (error) {
        setMessage(`Analyze trend failed: ${error instanceof Error ? error.message : String(error)}`);
        return null;
      } finally {
        setIsAnalyzing(false);
        setIsDecrypting(false);
      }
    },
    [secretBenchmark, instance, ethersSigner, chainId]
  );

  return {
    contractAddress: secretBenchmark.address,
    isDeployed,
    isSubmitting,
    isCalculating,
    isAnalyzing,
    isDecrypting,
    message,
    userRecordIds,
    submitBenchmark,
    refreshUserRecords,
    calculateStats,
    analyzeTrend,
  };
};

