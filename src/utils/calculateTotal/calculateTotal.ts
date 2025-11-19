/**
 * 根據輸入的字串，計算所有代幣金額的總和。
 * 支援以換行符 (\n) 或逗號 (,) 分隔的金額列表。
 * @param amountPerRecipient 包含多個金額的字串（例如 "100\n200,300"）。
 * @returns 所有有效金額的總和 (number)。
 */
export function calculateTotal(amountPerRecipient: string): number {
  // 1. 處理空字串
  if (!amountPerRecipient.trim()) {
    return 0;
  }

  // 2. 使用通用分隔符號切分字串
  // 正規表達式解釋:
  // /[\n,]+/g: 匹配一個或多個 (\+) 換行符 (\n) 或 (,) 逗號
  const amountsArray = amountPerRecipient.split(/[\n,]+/g);

  // 3. 遍歷並加總有效金額
  const total = amountsArray.reduce((sum, amountStr) => {
    // a. 清理字串，移除前後空白
    const trimmedStr = amountStr.trim();

    // b. 檢查是否為有效的數字
    // isNaN(Number(trimmedStr)) 用來判斷該字串是否能被轉換為有效數字
    if (trimmedStr === "" || isNaN(Number(trimmedStr))) {
      // 忽略空字串或非數字的項目
      return sum;
    }

    // c. 轉換為浮點數並加總
    const amount = parseFloat(trimmedStr);

    // 確保金額是正數 (雖然業務邏輯可能允許 0，但負數可能需要額外處理)
    if (amount < 0) {
      // 可以在此處加入錯誤處理或警告
      return sum;
    }

    return sum + amount;
  }, 0); // 初始總和設為 0

  return total;
}
