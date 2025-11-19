// Import necessary Synpress modules
import { defineWalletSetup } from "@synthetixio/synpress";
import { MetaMask } from "@synthetixio/synpress/playwright";

// Define a test seed phrase and password
const SEED_PHRASE =
  "test test test test test test test test test test test junk";
export const PASSWORD = "SynpressIsAwesomeNow!!!";

// Define the basic wallet setup
export default defineWalletSetup(PASSWORD, async (context, walletPage) => {
  console.log("🚀 [Setup] 開始執行 Wallet Setup..."); // 加入 Log

  // Create a new MetaMask instance
  const metamask = new MetaMask(context, walletPage, PASSWORD);

  console.log("🚀 [Setup] 準備匯入助記詞..."); // 加入 Log

  // Import the wallet using the seed phrase
  await metamask.importWallet(SEED_PHRASE);

  console.log("🚀 [Setup] 助記詞匯入完成！"); // 加入 Log
});
