import { describe, expect, it } from "vitest";
import { calculateSummary, calculateWishlistProgress } from "@/lib/finance";
import { getDateRange, parseTransactionFilters } from "@/lib/filters";
import { transactionSchema } from "@/lib/validations";

describe("calculateSummary", () => {
  it("tính đúng tổng thu, tổng chi và số dư", () => {
    const result = calculateSummary([
      { amount: 10000000, type: "INCOME" },
      { amount: 3000000, type: "EXPENSE" },
      { amount: 500000, type: "EXPENSE" },
    ]);

    expect(result).toEqual({
      totalIncome: 10000000,
      totalExpense: 3500000,
      balance: 6500000,
    });
  });

  it("trả về số dư âm khi tổng chi vượt tổng thu", () => {
    const result = calculateSummary([
      { amount: 1000000, type: "INCOME" },
      { amount: 2500000, type: "EXPENSE" },
    ]);
    expect(result.balance).toBe(-1500000);
  });
});

describe("calculateWishlistProgress", () => {
  it("trả về 0% khi số dư âm hoặc giá trị mục tiêu <= 0", () => {
    expect(calculateWishlistProgress(-500000, 1000000)).toBe(0);
    expect(calculateWishlistProgress(500000, 0)).toBe(0);
  });

  it("giới hạn tiến độ trong khoảng 0-100%", () => {
    expect(calculateWishlistProgress(2500000, 5000000)).toBe(50);
    expect(calculateWishlistProgress(12000000, 5000000)).toBe(100);
  });
});

describe("getDateRange & parseTransactionFilters", () => {
  it("tính đúng khoảng tháng trước kể cả khi lùi từ tháng 1 sang tháng 12 năm trước", () => {
    const jan = new Date(2026, 0, 15); // 15/01/2026
    const range = getDateRange("last-month", jan);

    expect(range?.gte).toEqual(new Date(2025, 11, 1, 0, 0, 0, 0));
    expect(range?.lt).toEqual(new Date(2026, 0, 1, 0, 0, 0, 0));
  });

  it("chuẩn hóa tham số lọc URL không hợp lệ về giá trị mặc định", () => {
    const filters = parseTransactionFilters({
      period: "invalid",
      category: "HACK",
      type: "UNKNOWN",
      q: "  cơm trưa  ",
    });

    expect(filters).toEqual({
      period: "all",
      category: "ALL",
      type: "ALL",
      q: "cơm trưa",
    });
  });
});

describe("transactionSchema (Zod 4)", () => {
  it("chấp nhận giao dịch hợp lệ", () => {
    const parsed = transactionSchema.safeParse({
      amount: "150000",
      description: "Ăn trưa",
      type: "EXPENSE",
      category: "FOOD",
      date: "2026-11-29",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.amount).toBe(150000);
    }
  });

  it("từ chối số tiền âm, số thập phân hoặc mô tả rỗng/quá 120 ký tự", () => {
    const invalid = transactionSchema.safeParse({
      amount: "-5000",
      description: "   ",
      type: "EXPENSE",
      category: "FOOD",
      date: "2026-11-29",
    });

    expect(invalid.success).toBe(false);

    const decimal = transactionSchema.safeParse({
      amount: "10.5",
      description: "a".repeat(121),
      type: "EXPENSE",
      category: "FOOD",
      date: "2026-11-29",
    });

    expect(decimal.success).toBe(false);
  });
});