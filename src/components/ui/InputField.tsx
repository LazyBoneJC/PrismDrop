import * as React from "react";

export interface InputFormProps {
  label: string;
  placeholder: string;
  value?: string;
  type?: string;
  large?: boolean;
  // 保持老師的版本，使用標準 React 事件型別
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
}

export function InputForm({
  label,
  placeholder,
  value,
  type,
  large,
  onChange,
}: InputFormProps) {
  // 使用一個從 label 產生的唯一 ID，用於 htmlFor 連結
  const inputId = `input-${label.replace(/\s/g, "-")}`;

  return (
    <div className="flex flex-col gap-1.5">
      {/* 💡 改善點 1: 增加 htmlFor 連結 */}
      <label htmlFor={inputId} className="text-zinc-600 font-medium text-sm">
        {label}
      </label>

      {large ? (
        <textarea
          id={inputId} // 連結 id
          className={`bg-white py-2 px-3 border border-zinc-300 placeholder:text-zinc-500 text-zinc-900 shadow-xs rounded-lg focus:ring-4 focus:ring-zinc-400/15 focus:outline-none h-24 align-text-top resize-y`}
          placeholder={placeholder}
          value={value || ""}
          onChange={onChange}
        />
      ) : (
        <input
          id={inputId} // 連結 id
          className={`bg-white py-2 px-3 border border-zinc-300 placeholder:text-zinc-500 text-zinc-900 shadow-xs rounded-lg focus:ring-4 focus:ring-zinc-400/15 focus:outline-none`}
          type={type}
          placeholder={placeholder}
          value={value || ""}
          onChange={onChange}
          // 💡 改善點 2: 針對數字輸入增加邊界屬性
          {...(type === "number" && { min: 0, step: "any" })}
        />
      )}
    </div>
  );
}
