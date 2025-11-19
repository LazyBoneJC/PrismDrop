"use client";

import Image from "next/image";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { FaGithub } from "react-icons/fa";

export function Header() {
  const githubUrl = "https://github.com/LazyBoneJC/PrismDrop"; // 請替換成您的實際連結

  return (
    // <header> 容器設定:
    // flex: 啟用 Flexbox
    // justify-between: 內容左右兩端對齊 (Title group vs. Connect button)
    // items-center: 垂直置中對齊
    // p-4: 四周 padding (p-4 = 1rem)
    // border-b: 底部邊框
    // shadow-md: 輕微陰影
    <header className="flex justify-between items-center p-4 border-b border-gray-200 shadow-sm bg-white sticky top-0 z-10">
      {/* 標題與 GitHub 連結區塊 (左側) */}
      {/* flex items-center: 讓 h1 和 a 垂直置中對齊 */}
      {/* space-x-6: 元素間距 (6 = 1.5rem) */}
      <div className="flex items-center space-x-6">
        {/* 標題 */}
        {/* text-xl: 字體大小 (text-xl = 1.25rem) */}
        <Link href="/" className="flex items-center gap-1 text-zinc-800">
          <Image src="/prism.png" alt="PrismDrop Logo" width={36} height={36} />
          <h1 className="text-xl font-bold text-gray-900">PrismDrop</h1>
        </Link>

        {/* GitHub 連結/按鈕 */}
        <a
          href={githubUrl}
          target="_blank" // 在新分頁打開
          rel="noopener noreferrer"
          aria-label="GitHub Repository"
          // text-gray-600: 預設顏色
          // hover:text-gray-900: 滑鼠懸停時顏色加深
          // transition: 啟用過渡動畫
          className="text-gray-600 hover:text-gray-900 transition"
        >
          {/* 使用 FaGithub 圖標，尺寸為 24px */}
          <FaGithub size={24} />
        </a>
      </div>

      {/* 連接錢包按鈕 (右側) */}
      <div>
        <ConnectButton />
      </div>
    </header>
  );
}
