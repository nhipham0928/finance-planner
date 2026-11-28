import { describe, expect, it } from "vitest";
import { getMonthlyComparison } from "@/lib/finance";
import { parseTransactionsCsv, transactionsToCsv } from "@/lib/csv";

describe("getMonthlyComparison", () => {
  it("tổng hợp đúng 6 tháng gần nhất và % thay đổi chi tiêu so với tháng trước", () => {
    const now = new Date(2026, 10, 29); // 29/11/2026
    const report = getMonthlyComparison(
      [
        { amount: 10000000, type: "INCOME", date: new Date(2026, 10, 5) },
        { amount: 6000000, type: "EXPENSE", date: new Date(2026, 10, 10) },
        { amount: 5000000, type: "EXPENSE", date: new Date(2026, 9, 15) },
      ],
      6,
      now
    );

    expect(report.months).toHaveLength(6);
    expect(report.currentExpense).toBe(6000000);
    expect(report.previousExpense).toBe(5000000);
    expect(report.expenseChangePercent).toBe(20);
  });
});

describe("CSV export & import validation", () => {
  it("xuất CSV đúng định dạng và đọc ngược lại khớp dữ liệu (kể cả mô tả có dấu phẩy)", () => {
    const csv = transactionsToCsv([
      {
        date: "2026-11-29",
        type: "EXPENSE",
        category: "FOOD",
        amount: 75000,
        description: "Cơm tấm, trà đá",
      },
    ]);

    const parsed = parseTransactionsCsv(csv);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.rows).toHaveLength(1);
      expect(parsed.rows[0]).toEqual({
        date: "2026-11-29",
        type: "EXPENSE",
        category: "FOOD",
        amount: 75000,
        description: "Cơm tấm, trà đá",
      });
    }
  });

  it("từ chối file CSV thiếu cột bắt buộc hoặc sai định dạng số tiền", () => {
    const missingHeader = parseTransactionsCsv("date,amount\n2026-11-29,50000");
    expect(missingHeader.ok).toBe(false);

    const invalidRow = parseTransactionsCsv(
      "date,type,category,amount,description\n2026-11-29,EXPENSE,FOOD,-500,Lỗi tiền âm"
    );
    expect(invalidRow.ok).toBe(false);
    if (!invalidRow.ok) {
      expect(invalidRow.errors[0]).toContain("Dòng 2");
    }
  });
});