import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedSecretBenchmark = await deploy("SecretBenchmark", {
    from: deployer,
    log: true,
  });

  console.log(`SecretBenchmark contract: `, deployedSecretBenchmark.address);
};
export default func;
func.id = "deploy_secretbenchmark"; // id required to prevent reexecution
func.tags = ["SecretBenchmark"];

