<a id="readme-top"></a>

<br />
<div align="center"\>
  <a href="https://github.com/LazyBoneJC/PrismDrop">
    <img src="./public/prism-drop-demo.png" alt="Logo" width="800" height="400">
  </a>

<h3 align="center"\>💎 PrismDrop 💎</h3>
   <p align="center"\>
      An efficient ERC-20 token distribution protocol built with Next.js
   </p>
   <p align="center"\>
     <a href="https://prism-drop.vercel.app/">Ckick here to use PrismDrop</a>
   </p>
</div>

---

**PrismDrop** is a decentralized, efficient ERC-20 token distribution protocol built with **Next.js 16**. It allows users to batch-send tokens to multiple recipients in a single transaction, significantly reducing gas costs and simplifying asset management.

> **Note:** This project demonstrates a full-stack Web3 development workflow, including smart contract integration, reactive UI state management, and automated E2E testing with Synpress.

---

## 🚀 Features

- **Batch Token Transfer:** Distribute ERC-20 tokens to multiple addresses in one transaction to save gas.
- **Multi-Chain Support:** Configured for Ethereum Mainnet, zkSync Era, Arbitrum, Optimism, Base, and Sepolia.
- **Reactive UI:** Real-time token validation (Name, Symbol, Decimals) and allowance checking using `wagmi` hooks.
- **Smart Validation:** Automatically filters invalid addresses and calculates total amounts in Wei and Ether.
- **State Persistence:** Uses local storage to prevent data loss during page reloads.
- **Modern Stack:** Built with React 19, Tailwind CSS v4, and TypeScript.

---

## 🛠 Tech Stack

### Frontend

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **State Management:** React Hooks & LocalStorage
- **Build Tool:** Turbopack (via Next.js)

### Web3 Integration

- **Connectors:** RainbowKit
- **Hooks:** Wagmi v2
- **Low-level Interactions:** Viem
- **Contract Interface:** ABI handling for standard ERC-20 and custom TSender contracts.

### Testing (QA)

- **Unit Testing:** Vitest
- **E2E Testing:** Synpress v4 (Alpha) + Playwright

---

## 📦 Installation

1.  **Clone the repository**

    ```bash
    git clone [https://github.com/lazybonejc/prism-drop.git](https://github.com/lazybonejc/prism-drop.git)
    cd prism-drop
    ```

2.  **Install dependencies**
    This project uses `pnpm` for package management.

    ```bash
    pnpm install
    ```

3.  **Setup Environment Variables**
    Create a `.env` file in the root directory (refer to `.env.example` if available):

    ```env
    NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
    NEXT_PUBLIC_ALCHEMY_KEY=your_alchemy_key_here
    ```

4.  **Run Development Server**
    ```bash
    pnpm dev
    ```
    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 🧪 Testing Strategy

This project implements a robust testing strategy to ensure reliability in Web3 interactions, solving complex dependency challenges between Playwright and Web3 tools.

### Unit Testing

We use **Vitest** for logic-heavy utility functions, such as input parsing and total amount calculations.

```bash
pnpm test:unit
```

### End-to-End (E2E) Testing with Synpress

We use **Synpress (v4 Alpha)** combined with **Playwright** to simulate real user interactions with a crypto wallet (MetaMask).

**Key Configuration:**

- **Framework:** Playwright v1.44.1 (Pinned via `pnpm overrides` to support Manifest V2 extensions).
- **Wallet:** MetaMask v11.9.1 (Cached locally for stability).
- **Network:** Local Anvil Fork (Chain ID: 31337).

**To run E2E tests:**

1.  **Start the local blockchain (Anvil)** (Optional, depending on your setup):

    ```bash
    anvil
    ```

2.  **Run the tests:**

    ```bash
    pnpm exec playwright test
    ```

    _This command will launch a Chromium instance with MetaMask pre-installed, connect to the dApp, and perform a full airdrop flow._

---

## 🏗 Architecture Highlights

### 1\. The Airdrop Flow

1.  **Connect Wallet:** Authenticate using RainbowKit.
2.  **Token Validation:** The app reads the `decimals` and `symbol` from the provided Token Address to ensure it's a valid ERC-20 contract.
3.  **Approval (ERC-20):** Checks the current `allowance`. If insufficient, triggers an `approve` transaction.
4.  **Distribution:** Calls the `airdropERC20` function on the PrismDrop contract, passing the recipients and amounts arrays.

### 2\. Dependency Management

Due to recent changes in Chrome's Manifest V3 support, this project explicitly locks `playwright` to version **1.44.1**. This ensures compatibility with the stable MetaMask automation tools provided by Synpress, demonstrating a solution to the "Dependency Hell" often encountered in Web3 testing.

---

## 📜 License

Distributed under the MIT License.

---

## 👏 Acknowledgments

- Based on the curriculum from [Cyfrin Updraft](https://updraft.cyfrin.io/).
- UI components powered by [Tailwind CSS](https://tailwindcss.com/).
- Wallet connection by [RainbowKit](https://www.rainbowkit.com/).
