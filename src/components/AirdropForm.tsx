// Input Fields:
// 1. Token Address
// 2. Recipients (textarea or file upload) (comma or new line separated)
// 3. Amount per Recipient (comma or new line separated)
// 4. Transaction Details (Token name, Amount in Wei, Amount in Token)(Gas Price, Gas Limit, Nonce, etc.)

"use client";

import { InputForm } from "@/src/components/ui/InputField";
import { useState, useMemo, useEffect } from "react";
import { chainsToTSender, tsenderAbi, erc20Abi } from "@/src/constants";
import {
  useChainId,
  useConfig,
  useAccount,
  useWriteContract,
  useReadContracts,
} from "wagmi";
import { readContract, waitForTransactionReceipt } from "@wagmi/core";
import { calculateTotal } from "@/src/utils"; // import from utils/index.ts
import { isAddress, formatUnits } from "viem";

// Custom hook to manage localStorage state
function useLocalStorage<T>(
  key: string,
  defaultValue: T
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    // 撿查 window 是否存在，避免 SSR 錯誤
    if (typeof window === "undefined") {
      return defaultValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : defaultValue;
    } catch (error) {
      console.error("Error reading from localStorage:", error);
      return defaultValue;
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.error("Error writing to localStorage:", error);
      }
    }
  }, [key, value]);

  return [value, setValue];
}

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Spinner Component
function Spinner() {
  return (
    <svg
      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );
}

export default function AirdropForm() {
  // const [tokenAddress, setTokenAddress] = useState("");
  // const [recipients, setRecipients] = useState("");
  // const [amountPerRecipient, setAmountPerRecipient] = useState("");

  // 用 custom hook 取代 useState，並同步到 localStorage
  const [tokenAddress, setTokenAddress] = useLocalStorage(
    "tsender_tokenAddress",
    ""
  );
  const [recipients, setRecipients] = useLocalStorage("tsender_recipients", "");
  const [amountPerRecipient, setAmountPerRecipient] = useLocalStorage(
    "tsender_amountPerRecipient",
    ""
  );

  const [isLoading, setIsLoading] = useState(false); // Button loading state
  const debouncedTokenAddress = useDebounce(tokenAddress, 500); // Debounced token address

  const chainId = useChainId();
  const config = useConfig();
  const account = useAccount();
  const totalAmount: number = useMemo(
    () => calculateTotal(amountPerRecipient),
    [amountPerRecipient]
  );
  const { data: hash, isPending, writeContractAsync } = useWriteContract();

  // 使用 useReadContracts hook 預先讀取 token 資訊（例如名稱和符號）
  const tokenContract = {
    abi: erc20Abi,
    address: debouncedTokenAddress as `0x${string}`,
  } as const;

  const {
    data: tokenData,
    isLoading: isTokenInfoLoading,
    isError: isTokenInfoError,
    error: tokenInfoFetchError,
  } = useReadContracts({
    contracts: [
      { ...tokenContract, functionName: "name" },
      { ...tokenContract, functionName: "symbol" },
      { ...tokenContract, functionName: "decimals" },
    ],
    query: {
      enabled: isAddress(debouncedTokenAddress), // 只有在地址有效時才執行
    },
  });

  async function getApprovedAmount(
    tSenderAddress: string | null
  ): Promise<number> {
    if (!tSenderAddress) {
      alert("No address found, please switch to a supported network.");
      return 0;
    }

    // read from the chain if we have approved enough tokens
    // Need to call ERC20's allowance function -> read-only function -> use Wagmi's useReadContract
    // If it's on solidity: token.allowance(userAddress, tSenderAddress)
    // response means; how much the user has approved the TSender contract to spend on their behalf
    const response = await readContract(config, {
      abi: erc20Abi,
      address: tokenAddress as `0x${string}`,
      functionName: "allowance",
      args: [account.address, tSenderAddress as `0x${string}`],
    });

    return response as number;
  }

  async function executeAirdrop(tsenderAddress: string) {
    try {
      const recipientsArray = recipients
        .split(/[\n,]+/g)
        .map((addr) => addr.trim())
        .filter((addr) => addr !== "");

      const amountsArray = amountPerRecipient
        .split(/[\n,]+/g)
        .map((amt) => amt.trim())
        .filter((amt) => amt !== "")
        .map((amt) => BigInt(amt));

      if (recipientsArray.length !== amountsArray.length) {
        alert("Recipients and amounts list do not match in length.");
        return;
      }

      const airdropHash = await writeContractAsync({
        abi: tsenderAbi,
        address: tsenderAddress as `0x${string}`,
        functionName: "airdropERC20",
        args: [
          tokenAddress as `0x${string}`,
          recipientsArray as `0x${string}`[],
          amountsArray,
          BigInt(totalAmount),
        ],
      });

      // --- 步驟 2：改進 UX ---
      // 我們也等待 Airdrop 交易被挖掘，而不只是提交
      const receipt = await waitForTransactionReceipt(config, {
        hash: airdropHash,
      });

      if (receipt.status !== "success") {
        alert("Airdrop transaction failed.");
        return; // 提早返回
      }

      alert("Airdrop transaction successful! Hash: " + airdropHash);
    } catch (error) {
      console.error("Airdrop execution failed:", error);
      alert("Airdrop failed. Check console for details.");
    }
  }

  async function handleSubmit() {
    // 1. Approve our TSender contract to send our tokens
    // 1a. If already approved, skip this step
    // 2. Call the airdrop function on the TSender contract
    // 3. Wait for transaction to be mined

    // 處理空值或格式錯誤的簡單驗證
    if (!tokenAddress || !recipients || !amountPerRecipient) {
      alert("Please fill in all fields.");
      return;
    }

    // const tsenderAddress = chainsToTSender[chainId]["tsender"];
    // const approvedAmount = await getApprovedAmount(tsenderAddress); // 定義：獲取已批准的金額

    const tsenderAddress = chainsToTSender[chainId]?.tsender;
    if (!tsenderAddress) {
      alert(
        "TSender contract not found for this network. Please switch networks."
      );
      return;
    }

    setIsLoading(true); // <-- 步驟 2：設置 Loading

    try {
      const approvedAmount = await getApprovedAmount(tsenderAddress); // 定義：獲取已批准的金額

      // 授權金額 < 總發送金額：需要批准更多金額
      if (approvedAmount < totalAmount) {
        const approvalHash = await writeContractAsync({
          abi: erc20Abi,
          address: tokenAddress as `0x${string}`,
          functionName: "approve",
          args: [tsenderAddress as `0x${string}`, BigInt(totalAmount)],
        });

        // 等待批准交易被挖掘
        const approvalReceipt = await waitForTransactionReceipt(config, {
          hash: approvalHash,
        });

        if (!approvalReceipt.status) {
          alert("Approval failed.");
          return;
        }
        console.log("Approval successful:", approvalReceipt);

        // Approve 完成後，執行 Airdrop
        await executeAirdrop(tsenderAddress);
      } else {
        await executeAirdrop(tsenderAddress);
      }
    } catch (error) {
      console.error("Handle submit error:", error);
      alert("An error occurred. Check console for details.");
    } finally {
      setIsLoading(false); // <-- 步驟 2：無論成功或失敗，都取消 Loading
    }

    alert("Airdrop transaction submitted!");
  }

  // (TokenDetailsBox 函式)
  function TokenDetailsBox() {
    const isValidAddress = isAddress(debouncedTokenAddress);

    if (isTokenInfoLoading && isValidAddress) {
      return (
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          Reading token info...
        </div>
      );
    }

    if (debouncedTokenAddress && !isValidAddress) {
      return (
        <div className="text-center p-4 bg-yellow-50 text-yellow-700 rounded-lg">
          Invalid token address format.
        </div>
      );
    }

    if (isTokenInfoError) {
      console.error("Token fetch error:", tokenInfoFetchError);
      return (
        <div className="text-center p-4 bg-red-50 text-red-700 rounded-lg">
          Failed to read token info. Is this a valid ERC20 address?
        </div>
      );
    }

    if (tokenData && tokenData.every((d) => d.status === "success")) {
      const [nameResult, symbolResult, decimalsResult] = tokenData;

      const tokenInfo = {
        name: nameResult.result as string,
        symbol: symbolResult.result as string,
        decimals: decimalsResult.result as number,
      };

      return (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
          <h3 className="text-lg font-semibold text-gray-800">Token Details</h3>
          <p className="text-gray-500">
            <div className="flex justify-between items-center">
              <strong>Name:</strong>
              <span className="font-medium">{tokenInfo.name}</span>
            </div>
          </p>
          <p className="text-gray-500">
            <div className="flex justify-between items-center">
              <strong>Symbol:</strong>
              <span className="font-medium">{tokenInfo.symbol}</span>
            </div>
          </p>
          <p className="text-gray-500">
            <div className="flex justify-between items-center">
              <strong>Decimals:</strong>
              <span className="font-medium">{tokenInfo.decimals}</span>
            </div>
          </p>

          <hr className="my-3 text-gray-500" />

          <h4 className="font-semibold mb-3 text-gray-800">Airdrop Total</h4>
          {totalAmount > 0 ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm text-gray-600">
                <strong>Total (Wei):</strong>
                <span className="font-mono break-all ml-4">
                  {totalAmount.toString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-lg font-bold text-blue-600">
                <strong>Total (Token):</strong>{" "}
                <span className="ml-4">
                  {formatUnits(BigInt(totalAmount), tokenInfo.decimals)}{" "}
                  {tokenInfo.symbol}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              Please enter an amount to see the total.
            </p>
          )}
        </div>
      );
    }

    return null;
  }

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white shadow-xl rounded-2xl p-6 sm:p-8 space-y-6">
        <h1 className="text-3xl font-bold text-center text-gray-600">
          Airdrop Form
        </h1>
        <InputForm
          label="Token Address"
          placeholder="0x..."
          value={tokenAddress}
          onChange={(e) => setTokenAddress(e.target.value)}
        />
        <InputForm
          label="Recipients (comma or new-line separated)"
          placeholder="0x..., 0x..., 0x..."
          value={recipients}
          onChange={(e) => setRecipients(e.target.value)}
          large={true}
        />
        <InputForm
          label="Amounts per Recipient (in WEI)"
          placeholder="1000000000000000000, 2000000000000000000..."
          value={amountPerRecipient}
          onChange={(e) => setAmountPerRecipient(e.target.value)}
          large={true}
        />
        <TokenDetailsBox />
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full mt-4 px-4 py-3 flex items-center justify-center bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Spinner />
              Processing...
            </>
          ) : (
            "Submit Airdrop"
          )}
        </button>
      </div>
    </div>
  );
}
