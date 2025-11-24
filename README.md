# SecretBenchmark

Private CPU/GPU Performance Analytics using Fully Homomorphic Encryption (FHE).

SecretBenchmark is a privacy-preserving performance analytics platform that uses FHEVM (Fully Homomorphic Encryption Virtual Machine) to enable encrypted computation on CPU/GPU performance data. Your data stays encrypted, even during analysis.

## 🎯 Features

- **Privacy-Preserving Analytics**: All performance data is encrypted using FHEVM, ensuring privacy even during computation
- **CPU/GPU Monitoring**: Track CPU usage, GPU usage, CPU cores, and GPU memory usage
- **Encrypted Storage**: Benchmark records are stored on-chain in encrypted form
- **Secure Analysis**: Perform analytics and generate reports without decrypting sensitive data
- **Modern Frontend**: Built with Next.js 15, React 19, and Tailwind CSS
- **Dual Mode Support**: Works with both local mock FHEVM and production Relayer SDK

## 📁 Project Structure

```
zama_secret_benchmark/
├── fhevm-hardhat-template/     # Smart contracts and Hardhat configuration
│   ├── contracts/              # Solidity contracts
│   │   ├── SecretBenchmark.sol # Main benchmark contract
│   │   └── FHECounter.sol      # Example FHE counter
│   ├── deploy/                 # Deployment scripts
│   ├── test/                   # Contract tests
│   └── tasks/                  # Hardhat custom tasks
│
└── secretbenchmark-frontend/   # Next.js frontend application
    ├── app/                    # Next.js app directory
    ├── components/             # React components
    ├── fhevm/                  # FHEVM integration layer
    ├── hooks/                  # Custom React hooks
    ├── scripts/                # Build and utility scripts
    └── abi/                    # Generated contract ABIs
```

## 🚀 Quick Start

### Prerequisites

- **Node.js**: Version 20 or higher
- **npm**: Version 7.0.0 or higher
- **MetaMask** or compatible Web3 wallet

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/lopadtas776/zama_secret_benchmark.git
   cd zama_secret_benchmark
   ```

2. **Install contract dependencies**

   ```bash
   cd fhevm-hardhat-template
   npm install
   ```

3. **Install frontend dependencies**

   ```bash
   cd ../secretbenchmark-frontend
   npm install
   ```

### Configuration

#### Contract Configuration

1. **Set up environment variables**

   ```bash
   cd fhevm-hardhat-template
   npx hardhat vars set MNEMONIC
   npx hardhat vars set INFURA_API_KEY
   npx hardhat vars set ETHERSCAN_API_KEY  # Optional
   ```

2. **Compile contracts**

   ```bash
   npm run compile
   ```

#### Frontend Configuration

The frontend automatically generates contract ABIs during build. No additional configuration needed.

## 🏃 Running the Application

### Local Development (Mock Mode)

1. **Start local Hardhat node**

   ```bash
   cd fhevm-hardhat-template
   npx hardhat node
   ```

2. **Deploy contracts to local network**

   ```bash
   npx hardhat deploy --network localhost
   ```

3. **Start frontend in mock mode**

   ```bash
   cd ../secretbenchmark-frontend
   npm run dev:mock
   ```

   The `dev:mock` script will:
   - Check if Hardhat node is running
   - Generate contract ABIs and addresses
   - Start Next.js dev server with mock FHEVM utils

### Production Mode (Relayer SDK)

1. **Deploy contracts to testnet**

   ```bash
   cd fhevm-hardhat-template
   npx hardhat deploy --network sepolia
   ```

2. **Start frontend in production mode**

   ```bash
   cd ../secretbenchmark-frontend
   npm run dev
   ```

   The `dev` script will:
   - Generate contract ABIs and addresses
   - Start Next.js dev server with real Relayer SDK

### Build for Production

```bash
cd secretbenchmark-frontend
npm run build
```

The static export will be available in the `out/` directory.

## 📜 Available Scripts

### Contract Scripts (`fhevm-hardhat-template/`)

| Script             | Description                    |
| ------------------ | ------------------------------ |
| `npm run compile`  | Compile all contracts         |
| `npm run test`     | Run all tests                 |
| `npm run coverage` | Generate coverage report      |
| `npm run lint`     | Run linting checks            |
| `npm run clean`    | Clean build artifacts         |
| `npm run deploy`   | Deploy contracts              |

### Frontend Scripts (`secretbenchmark-frontend/`)

| Script              | Description                                    |
| ------------------- | ---------------------------------------------- |
| `npm run dev:mock`  | Start dev server with mock FHEVM (localhost)  |
| `npm run dev`       | Start dev server with real Relayer SDK        |
| `npm run build`     | Build static export                            |
| `npm run genabi`    | Generate contract ABIs and addresses          |
| `npm run check:static` | Verify static export compatibility           |

## 🔐 Security & Privacy

- All performance data is encrypted using FHEVM before being stored on-chain
- Data remains encrypted during computation and analysis
- Users maintain full control over their encrypted data
- Decryption requires explicit user authorization

## 🧪 Testing

### Contract Tests

```bash
cd fhevm-hardhat-template
npm run test
```

### Test on Sepolia

```bash
npm run test:sepolia
```

## 📚 Documentation

- [FHEVM Documentation](https://docs.zama.ai/fhevm)
- [FHEVM Hardhat Setup Guide](https://docs.zama.ai/protocol/solidity-guides/getting-started/setup)
- [FHEVM Testing Guide](https://docs.zama.ai/protocol/solidity-guides/development-guide/hardhat/write_test)

## 🛠️ Technology Stack

### Smart Contracts
- **Solidity** ^0.8.24
- **FHEVM Solidity** ^0.9.1
- **Hardhat** ^2.26.0
- **Ethers.js** ^6.15.0

### Frontend
- **Next.js** ^15.4.2
- **React** ^19.1.0
- **TypeScript** ^5
- **Tailwind CSS** ^3.4.1
- **@zama-fhe/relayer-sdk** ^0.3.0-5
- **@fhevm/mock-utils** ^0.3.0-1

## 📄 License

This project is licensed under the BSD-3-Clause-Clear License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🆘 Support

- **GitHub Issues**: [Report bugs or request features](https://github.com/lopadtas776/zama_secret_benchmark/issues)
- **FHEVM Documentation**: [docs.zama.ai](https://docs.zama.ai)
- **Zama Community**: [Discord](https://discord.gg/zama)

---

**Built with ❤️ using FHEVM by Zama**

