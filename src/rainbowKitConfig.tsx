"use client";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { anvil, zksync, mainnet } from "wagmi/chains";
import fakeIndexedDB from "fake-indexeddb";
import IDBKeyRange from "@/node_modules/fake-indexeddb/lib/FDBKeyRange";

// 🛠️ 解決方案：在 Server 端 Polyfill indexedDB
// WalletConnect 在建置時會檢查 indexedDB，我們塞一個假的給它防止報錯
if (typeof window === "undefined") {
  // 將假的物件掛載到 global 變數
  global.indexedDB = fakeIndexedDB;
  global.IDBKeyRange = IDBKeyRange;
}

export default getDefaultConfig({
  appName: "PrismDrop",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
  chains: [anvil, zksync, mainnet],
  ssr: true, // 保持 true
});
