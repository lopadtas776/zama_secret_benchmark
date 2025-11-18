
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const SecretBenchmarkABI = {
  "abi": [
    {
      "inputs": [],
      "name": "ZamaProtocolUnsupported",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "recordId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "user",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        }
      ],
      "name": "BenchmarkSubmitted",
      "type": "event"
    },
    {
      "inputs": [
        {
          "internalType": "uint256[]",
          "name": "recentRecordIds",
          "type": "uint256[]"
        },
        {
          "internalType": "uint256[]",
          "name": "historicalRecordIds",
          "type": "uint256[]"
        },
        {
          "internalType": "uint8",
          "name": "metricType",
          "type": "uint8"
        },
        {
          "internalType": "externalEuint32",
          "name": "threshold",
          "type": "bytes32"
        },
        {
          "internalType": "bytes",
          "name": "inputProof",
          "type": "bytes"
        }
      ],
      "name": "analyzeTrend",
      "outputs": [
        {
          "internalType": "ebool",
          "name": "isAnomalous",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "recentAverage",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "historicalAverage",
          "type": "bytes32"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256[]",
          "name": "recordIds",
          "type": "uint256[]"
        },
        {
          "internalType": "uint8",
          "name": "metricType",
          "type": "uint8"
        }
      ],
      "name": "calculateStats",
      "outputs": [
        {
          "internalType": "euint32",
          "name": "average",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "variance",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "max",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "min",
          "type": "bytes32"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "confidentialProtocolId",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "recordId",
          "type": "uint256"
        }
      ],
      "name": "getRecord",
      "outputs": [
        {
          "internalType": "address",
          "name": "user",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        },
        {
          "internalType": "euint32",
          "name": "cpuUsage",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "gpuUsage",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "cpuCores",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "gpuMemoryUsage",
          "type": "bytes32"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "user",
          "type": "address"
        }
      ],
      "name": "getUserRecordIds",
      "outputs": [
        {
          "internalType": "uint256[]",
          "name": "",
          "type": "uint256[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "recordCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "records",
      "outputs": [
        {
          "internalType": "address",
          "name": "user",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        },
        {
          "internalType": "euint32",
          "name": "cpuUsage",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "gpuUsage",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "cpuCores",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "gpuMemoryUsage",
          "type": "bytes32"
        },
        {
          "internalType": "bool",
          "name": "exists",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "externalEuint32",
          "name": "encryptedCpuUsage",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encryptedGpuUsage",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encryptedCpuCores",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encryptedGpuMemoryUsage",
          "type": "bytes32"
        },
        {
          "internalType": "bytes",
          "name": "inputProof",
          "type": "bytes"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        }
      ],
      "name": "submitBenchmark",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "userRecords",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    }
  ]
} as const;

