"use client";

// import AirdropForm from "@/src/components/AirdropForm";
import HomeContent from "@/src/components/HomeContent";
import { useAccount } from "wagmi";

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <div>
      {isConnected ? (
        <div>
          <HomeContent />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
          <h1 className="text-4xl font-bold mb-4">
            Welcome to the Airdrop App
          </h1>
          <p className="text-lg text-gray-600">
            Please connect your wallet to continue.
          </p>
        </div>
      )}
    </div>
  );
}
