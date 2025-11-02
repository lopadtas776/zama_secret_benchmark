// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32, ebool} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title SecretBenchmark - Private CPU/GPU Performance Analytics
/// @author SecretBenchmark
/// @notice A contract for storing and analyzing encrypted CPU/GPU performance data
contract SecretBenchmark is ZamaEthereumConfig {
    /// @notice Benchmark record structure
    struct BenchmarkRecord {
        address user;              // User address
        uint256 timestamp;          // Unix timestamp
        euint32 cpuUsage;          // CPU usage (0-10000, representing 0-100%)
        euint32 gpuUsage;          // GPU usage (0-10000, representing 0-100%)
        euint32 cpuCores;          // CPU cores count
        euint32 gpuMemoryUsage;    // GPU memory usage (0-10000, representing 0-100%)
        bool exists;               // Record existence flag
    }

    /// @notice Mapping from record ID to BenchmarkRecord
    mapping(uint256 => BenchmarkRecord) public records;
    
    /// @notice Mapping from user address to their record IDs
    mapping(address => uint256[]) public userRecords;
    
    /// @notice Total number of records
    uint256 public recordCount;

    /// @notice Statistics result structure
    struct StatsResult {
        euint32 average;
        euint32 variance;
        euint32 max;
        euint32 min;
    }

    /// @notice Event emitted when a new benchmark is submitted
    event BenchmarkSubmitted(uint256 indexed recordId, address indexed user, uint256 timestamp);

    /// @notice Submit a new benchmark record
    /// @param encryptedCpuUsage Encrypted CPU usage (0-10000)
    /// @param encryptedGpuUsage Encrypted GPU usage (0-10000)
    /// @param encryptedCpuCores Encrypted CPU cores count
    /// @param encryptedGpuMemoryUsage Encrypted GPU memory usage (0-10000)
    /// @param inputProof Input proof for encrypted values
    /// @param timestamp Unix timestamp
    function submitBenchmark(
        externalEuint32 encryptedCpuUsage,
        externalEuint32 encryptedGpuUsage,
        externalEuint32 encryptedCpuCores,
        externalEuint32 encryptedGpuMemoryUsage,
        bytes calldata inputProof,
        uint256 timestamp
    ) external {
        // Convert external encrypted values to internal euint32
        euint32 cpuUsage = FHE.fromExternal(encryptedCpuUsage, inputProof);
        euint32 gpuUsage = FHE.fromExternal(encryptedGpuUsage, inputProof);
        euint32 cpuCores = FHE.fromExternal(encryptedCpuCores, inputProof);
        euint32 gpuMemoryUsage = FHE.fromExternal(encryptedGpuMemoryUsage, inputProof);

        // Create new record
        uint256 recordId = recordCount;
        records[recordId] = BenchmarkRecord({
            user: msg.sender,
            timestamp: timestamp,
            cpuUsage: cpuUsage,
            gpuUsage: gpuUsage,
            cpuCores: cpuCores,
            gpuMemoryUsage: gpuMemoryUsage,
            exists: true
        });

        // Add to user's record list
        userRecords[msg.sender].push(recordId);
        recordCount++;

        // Allow user to decrypt their own data
        FHE.allowThis(cpuUsage);
        FHE.allowThis(gpuUsage);
        FHE.allowThis(cpuCores);
        FHE.allowThis(gpuMemoryUsage);
        FHE.allow(cpuUsage, msg.sender);
        FHE.allow(gpuUsage, msg.sender);
        FHE.allow(cpuCores, msg.sender);
        FHE.allow(gpuMemoryUsage, msg.sender);

        emit BenchmarkSubmitted(recordId, msg.sender, timestamp);
    }

    /// @notice Get user's record IDs
    /// @param user User address
    /// @return Array of record IDs
    function getUserRecordIds(address user) external view returns (uint256[] memory) {
        return userRecords[user];
    }

    /// @notice Get a benchmark record
    /// @param recordId Record ID
    /// @return user User address
    /// @return timestamp Unix timestamp
    /// @return cpuUsage Encrypted CPU usage
    /// @return gpuUsage Encrypted GPU usage
    /// @return cpuCores Encrypted CPU cores
    /// @return gpuMemoryUsage Encrypted GPU memory usage
    function getRecord(uint256 recordId) external view returns (
        address user,
        uint256 timestamp,
        euint32 cpuUsage,
        euint32 gpuUsage,
        euint32 cpuCores,
        euint32 gpuMemoryUsage
    ) {
        require(records[recordId].exists, "Record does not exist");
        BenchmarkRecord memory record = records[recordId];
        return (
            record.user,
            record.timestamp,
            record.cpuUsage,
            record.gpuUsage,
            record.cpuCores,
            record.gpuMemoryUsage
        );
    }

    /// @notice Calculate statistics for a set of records
    /// @param recordIds Array of record IDs to analyze
    /// @param metricType 0 = CPU usage, 1 = GPU usage, 2 = CPU cores, 3 = GPU memory usage
    /// @return average Encrypted average value
    /// @return variance Encrypted variance value
    /// @return max Encrypted maximum value
    /// @return min Encrypted minimum value
    function calculateStats(
        uint256[] calldata recordIds,
        uint8 metricType
    ) external returns (
        euint32 average,
        euint32 variance,
        euint32 max,
        euint32 min
    ) {
        require(recordIds.length > 0, "No records provided");

        euint32 sum = FHE.asEuint32(0);
        euint32 currentMax = FHE.asEuint32(0);
        euint32 currentMin = FHE.asEuint32(type(uint32).max);

        // First pass: calculate sum, max, and min
        for (uint256 i = 0; i < recordIds.length; i++) {
            require(records[recordIds[i]].exists, "Record does not exist");
            BenchmarkRecord memory record = records[recordIds[i]];
            
            euint32 value;
            if (metricType == 0) {
                value = record.cpuUsage;
            } else if (metricType == 1) {
                value = record.gpuUsage;
            } else if (metricType == 2) {
                value = record.cpuCores;
            } else {
                value = record.gpuMemoryUsage;
            }

            sum = FHE.add(sum, value);
            currentMax = FHE.max(currentMax, value);
            currentMin = FHE.min(currentMin, value);
        }

        // Calculate average: sum / count
        average = FHE.div(sum, uint32(recordIds.length));

        // Second pass: calculate variance
        euint32 varianceSum = FHE.asEuint32(0);
        for (uint256 i = 0; i < recordIds.length; i++) {
            BenchmarkRecord memory record = records[recordIds[i]];
            
            euint32 value;
            if (metricType == 0) {
                value = record.cpuUsage;
            } else if (metricType == 1) {
                value = record.gpuUsage;
            } else if (metricType == 2) {
                value = record.cpuCores;
            } else {
                value = record.gpuMemoryUsage;
            }

            // Calculate (value - average)^2
            euint32 diff = FHE.sub(value, average);
            euint32 diffSquared = FHE.mul(diff, diff);
            varianceSum = FHE.add(varianceSum, diffSquared);
        }

        // Variance = varianceSum / count
        variance = FHE.div(varianceSum, uint32(recordIds.length));

        // Allow caller to decrypt results
        FHE.allowThis(average);
        FHE.allowThis(variance);
        FHE.allowThis(currentMax);
        FHE.allowThis(currentMin);
        FHE.allow(average, msg.sender);
        FHE.allow(variance, msg.sender);
        FHE.allow(currentMax, msg.sender);
        FHE.allow(currentMin, msg.sender);

        return (average, variance, currentMax, currentMin);
    }

    /// @notice Helper function to get metric value from record
    function _getMetricValue(BenchmarkRecord memory record, uint8 metricType) private pure returns (euint32) {
        if (metricType == 0) {
            return record.cpuUsage;
        } else if (metricType == 1) {
            return record.gpuUsage;
        } else if (metricType == 2) {
            return record.cpuCores;
        } else {
            return record.gpuMemoryUsage;
        }
    }

    /// @notice Analyze trend and detect anomalies
    /// @param recentRecordIds Array of recent record IDs
    /// @param historicalRecordIds Array of historical record IDs for comparison
    /// @param metricType 0 = CPU usage, 1 = GPU usage, 2 = CPU cores, 3 = GPU memory usage
    /// @param threshold Encrypted threshold value for anomaly detection
    /// @return isAnomalous Encrypted boolean indicating if anomaly detected
    /// @return recentAverage Encrypted average of recent records
    /// @return historicalAverage Encrypted average of historical records
    function analyzeTrend(
        uint256[] calldata recentRecordIds,
        uint256[] calldata historicalRecordIds,
        uint8 metricType,
        externalEuint32 threshold,
        bytes calldata inputProof
    ) external returns (
        ebool isAnomalous,
        euint32 recentAverage,
        euint32 historicalAverage
    ) {
        require(recentRecordIds.length > 0, "No recent records");
        require(historicalRecordIds.length > 0, "No historical records");

        euint32 thresholdValue = FHE.fromExternal(threshold, inputProof);

        // Calculate recent average
        euint32 recentSum = FHE.asEuint32(0);
        for (uint256 i = 0; i < recentRecordIds.length; i++) {
            require(records[recentRecordIds[i]].exists, "Record does not exist");
            recentSum = FHE.add(recentSum, _getMetricValue(records[recentRecordIds[i]], metricType));
        }
        recentAverage = FHE.div(recentSum, uint32(recentRecordIds.length));

        // Calculate historical average
        euint32 historicalSum = FHE.asEuint32(0);
        for (uint256 i = 0; i < historicalRecordIds.length; i++) {
            require(records[historicalRecordIds[i]].exists, "Record does not exist");
            historicalSum = FHE.add(historicalSum, _getMetricValue(records[historicalRecordIds[i]], metricType));
        }
        historicalAverage = FHE.div(historicalSum, uint32(historicalRecordIds.length));

        // Calculate difference and check threshold
        euint32 diff = FHE.sub(recentAverage, historicalAverage);
        ebool diffExceedsThreshold = FHE.or(
            FHE.gt(diff, thresholdValue),
            FHE.gt(FHE.sub(historicalAverage, recentAverage), thresholdValue)
        );

        isAnomalous = diffExceedsThreshold;

        // Allow caller to decrypt results
        FHE.allowThis(recentAverage);
        FHE.allowThis(historicalAverage);
        FHE.allowThis(isAnomalous);
        FHE.allow(recentAverage, msg.sender);
        FHE.allow(historicalAverage, msg.sender);
        FHE.allow(isAnomalous, msg.sender);

        return (isAnomalous, recentAverage, historicalAverage);
    }
}

