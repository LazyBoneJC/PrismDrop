// import { test, expect } from "@playwright/test";
import basicSetup, { PASSWORD } from "../wallet-setup/basic.setup";
import { testWithSynpress } from "@synthetixio/synpress";
import { MetaMask, metaMaskFixtures } from "@synthetixio/synpress/playwright";
import { anvil2Address, mockTokenAddress, oneAmount } from "../test-constants";

const test = testWithSynpress(metaMaskFixtures(basicSetup));

const { expect } = test;

test("Should show the Airdrop Form when connected, otherwise, not", async ({
  page,
  context,
  metamaskPage,
  extensionId,
}) => {
  const metamask = new MetaMask(context, metamaskPage, PASSWORD, extensionId);

  // Check if we see "Please connect your wallet to continue." when not connected
  await page.goto("/");

  await expect(
    page.locator("text=Please connect your wallet to continue.")
  ).toBeVisible();

  // Click on Connect Wallet button
  await page.getByTestId("rk-connect-button").click();

  // Select MetaMask option
  const metamaskOption = page.getByTestId("rk-wallet-option-metaMask");
  await metamaskOption.waitFor({ state: "visible", timeout: 30000 });
  await metamaskOption.click();

  // Connect to the Dapp
  await metamask.connectToDapp();

  const customNetwork = {
    name: "Anvil",
    rpcUrl: "http://127.0.0.1:8545",
    chainId: 31337,
    symbol: "ETH",
  };

  // Add and switch to the custom network
  await metamask.addNetwork(customNetwork);

  // Verify that we see the Airdrop Form after connecting
  await expect(page.getByText("Token Address")).toBeVisible();
  await expect(
    page.getByText("Recipients (comma or new-line separated)")
  ).toBeVisible();
  await expect(page.getByText("Amounts per Recipient (in WEI)")).toBeVisible();

  // Fill out the Airdrop Form
  await page.getByLabel("Token Address").fill(mockTokenAddress);
  await page
    .getByLabel("Recipients (comma or new-line separated)")
    .fill(anvil2Address);
  await page.getByLabel("Amounts per Recipient (in WEI)").fill(oneAmount);

  // Verify that the form is filled out correctly
  await expect(page.getByText("Mock Token")).toBeVisible();
});
