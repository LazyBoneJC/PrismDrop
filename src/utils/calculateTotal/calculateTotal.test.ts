import { describe, it, expect } from "vitest";
import { calculateTotal } from "./calculateTotal"; // 假設路徑正確

// 使用 describe 建立一個測試套件來測試 calculateTotal 函式
describe("calculateTotal", () => {
  // --- 基礎功能測試 ---

  it("should return 0 for an empty string", () => {
    // 測試空字串
    expect(calculateTotal("")).toBe(0);
  });

  it("should return 0 for a string containing only whitespace", () => {
    // 測試只包含空白字元的字串
    expect(calculateTotal("  \n \t ")).toBe(0);
  });

  it("should correctly sum amounts separated by newlines (\\n)", () => {
    // 測試換行符分隔
    expect(calculateTotal("100\n200\n300")).toBe(600);
  });

  it("should correctly sum amounts separated by commas (,)", () => {
    // 測試逗號分隔
    expect(calculateTotal("50,150,250")).toBe(450);
  });

  it("should correctly sum amounts separated by mixed delimiters (newline and comma)", () => {
    // 測試混合分隔符
    expect(calculateTotal("10\n20,30\n40")).toBe(100);
  });

  it("should correctly sum single amount strings", () => {
    // 測試單一金額
    expect(calculateTotal("123.45")).toBe(123.45);
  });

  // --- 邊界與錯誤處理測試 ---

  it("should correctly handle leading/trailing whitespace around numbers", () => {
    // 測試數字周圍的空白
    expect(calculateTotal(" 1.1 \n 2.2 , 3.3 ")).toBeCloseTo(6.6); // 使用 toBeCloseTo 處理浮點數精度
  });

  it("should ignore non-numeric entries and sum valid numbers", () => {
    // 測試包含非數字字串的情況
    expect(calculateTotal("10,invalid,20\n30, ")).toBe(60);
  });

  it("should ignore empty entries created by multiple delimiters", () => {
    // 測試多個分隔符號連續出現的情況 (例如：,, 或 \n\n)
    expect(calculateTotal("100,,200\n\n300")).toBe(600);
  });

  it("should ignore negative amounts and sum positive numbers", () => {
    // 測試負數金額
    expect(calculateTotal("100,-50,200\n-10")).toBe(300);
  });

  it("should handle large numbers accurately", () => {
    // 測試大數字
    expect(calculateTotal("1000000.5\n500000.5")).toBe(1500001);
  });

  it("should return 0 if the string only contains invalid entries", () => {
    // 測試全部是無效輸入
    expect(calculateTotal("a,b,c\n-10, ")).toBe(0);
  });
});
