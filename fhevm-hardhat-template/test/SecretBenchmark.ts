import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ethers, fhevm } from "hardhat";
import { SecretBenchmark, SecretBenchmark__factory } from "../types";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

type Signers = {
  deployer: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
};

async function deployFixture() {
  const factory = (await ethers.getContractFactory("SecretBenchmark")) as SecretBenchmark__factory;
  const contract = (await factory.deploy()) as SecretBenchmark;
  const contractAddress = await contract.getAddress();

  return { contract, contractAddress };
}

describe("SecretBenchmark", function () {
  let signers: Signers;
  let contract: SecretBenchmark;
  let contractAddress: string;

  before(async function () {
    const ethSigners: HardhatEthersSigner[] = await ethers.getSigners();
    signers = { deployer: ethSigners[0], alice: ethSigners[1], bob: ethSigners[2] };
  });

  beforeEach(async function () {
    // Check whether the tests are running against an FHEVM mock environment
    if (!fhevm.isMock) {
      console.warn(`This hardhat test suite cannot run on Sepolia Testnet`);
      this.skip();
    }

    ({ contract, contractAddress } = await deployFixture());
  });

  it("should submit a benchmark record", async function () {
    const cpuUsage = 5000; // 50%
    const gpuUsage = 6000; // 60%
    const cpuCores = 8;
    const gpuMemoryUsage = 4000; // 40%
    const timestamp = Math.floor(Date.now() / 1000);

    // Encrypt values
    const encrypted = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(cpuUsage)
      .add32(gpuUsage)
      .add32(cpuCores)
      .add32(gpuMemoryUsage)
      .encrypt();

    const tx = await contract
      .connect(signers.alice)
      .submitBenchmark(
        encrypted.handles[0],
        encrypted.handles[1],
        encrypted.handles[2],
        encrypted.handles[3],
        encrypted.inputProof,
        timestamp
      );
    await tx.wait();

    // Check record count
    const recordCount = await contract.recordCount();
    expect(recordCount).to.eq(1n);

    // Check user records
    const userRecordIds = await contract.getUserRecordIds(signers.alice.address);
    expect(userRecordIds.length).to.eq(1);
    expect(userRecordIds[0]).to.eq(0n);
  });

  it("should calculate statistics correctly", async function () {
    const timestamp = Math.floor(Date.now() / 1000);

    // Submit multiple records
    const values = [3000, 4000, 5000, 6000, 7000]; // CPU usage values
    const recordIds: bigint[] = [];

    for (let i = 0; i < values.length; i++) {
      const encrypted = await fhevm
        .createEncryptedInput(contractAddress, signers.alice.address)
        .add32(values[i]) // CPU usage
        .add32(5000) // GPU usage
        .add32(8) // CPU cores
        .add32(5000) // GPU memory
        .encrypt();

      const tx = await contract
        .connect(signers.alice)
        .submitBenchmark(
          encrypted.handles[0],
          encrypted.handles[1],
          encrypted.handles[2],
          encrypted.handles[3],
          encrypted.inputProof,
          timestamp + i
        );
      await tx.wait();

      recordIds.push(BigInt(i));
    }

    // Calculate statistics for CPU usage (metricType = 0)
    const tx = await contract
      .connect(signers.alice)
      .calculateStats(recordIds, 0);
    await tx.wait();

    // Get stats after transaction
    const stats = await contract
      .connect(signers.alice)
      .calculateStats.staticCall(recordIds, 0);

    // Decrypt results
    const average = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.average,
      contractAddress,
      signers.alice
    );

    const max = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.max,
      contractAddress,
      signers.alice
    );

    const min = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      stats.min,
      contractAddress,
      signers.alice
    );

    // Verify results
    // Average should be (3000 + 4000 + 5000 + 6000 + 7000) / 5 = 5000
    expect(average).to.eq(5000n);
    expect(max).to.eq(7000n);
    expect(min).to.eq(3000n);
  });

  it("should detect anomalies in trend analysis", async function () {
    const timestamp = Math.floor(Date.now() / 1000);

    // Submit historical records (baseline)
    const historicalValues = [4000, 4100, 3900, 4050, 3950];
    for (let i = 0; i < historicalValues.length; i++) {
      const encrypted = await fhevm
        .createEncryptedInput(contractAddress, signers.alice.address)
        .add32(historicalValues[i]) // CPU usage
        .add32(5000) // GPU usage
        .add32(8) // CPU cores
        .add32(5000) // GPU memory
        .encrypt();

      const tx = await contract
        .connect(signers.alice)
        .submitBenchmark(
          encrypted.handles[0],
          encrypted.handles[1],
          encrypted.handles[2],
          encrypted.handles[3],
          encrypted.inputProof,
          timestamp + i
        );
      await tx.wait();
    }

    // Submit recent records (with anomaly - much higher values)
    const recentValues = [8000, 8500, 8200];
    const recentRecordIds: bigint[] = [];
    for (let i = 0; i < recentValues.length; i++) {
      const encrypted = await fhevm
        .createEncryptedInput(contractAddress, signers.alice.address)
        .add32(recentValues[i]) // CPU usage
        .add32(5000) // GPU usage
        .add32(8) // CPU cores
        .add32(5000) // GPU memory
        .encrypt();

      const tx = await contract
        .connect(signers.alice)
        .submitBenchmark(
          encrypted.handles[0],
          encrypted.handles[1],
          encrypted.handles[2],
          encrypted.handles[3],
          encrypted.inputProof,
          timestamp + historicalValues.length + i
        );
      await tx.wait();

      recentRecordIds.push(BigInt(historicalValues.length + i));
    }

    // Set threshold (1000 = 10% difference)
    const threshold = 1000;
    const encryptedThreshold = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(threshold)
      .encrypt();

    const historicalRecordIds = [0n, 1n, 2n, 3n, 4n];

    // Analyze trend
    const tx2 = await contract
      .connect(signers.alice)
      .analyzeTrend(
        recentRecordIds,
        historicalRecordIds,
        0, // CPU usage
        encryptedThreshold.handles[0],
        encryptedThreshold.inputProof
      );
    await tx2.wait();

    // Get trend after transaction
    const trend = await contract
      .connect(signers.alice)
      .analyzeTrend.staticCall(
        recentRecordIds,
        historicalRecordIds,
        0, // CPU usage
        encryptedThreshold.handles[0],
        encryptedThreshold.inputProof
      );

    // Decrypt anomaly result
    const isAnomalous = await fhevm.userDecryptEbool(
      trend.isAnomalous,
      contractAddress,
      signers.alice
    );

    // Should detect anomaly (recent average ~8233 vs historical ~4000, difference > 1000)
    expect(isAnomalous).to.be.true;
  });
});

