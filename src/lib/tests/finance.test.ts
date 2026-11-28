import { describe, expect, it } from "vitest";
import {
  calculateSummary,
  calculateWishlistProgress,
  evaluateSavingsMilestones,
  getMonthlyExpenseBreakdown,
} from "@/lib/finance";
import { getDateRange, parseTransactionFilters } from "@/lib/filters";
import { transactionSchema, wishlistSchema } from "@/lib/validations";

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

describe("evaluateSavingsMilestones", () => {
  const items = [{ id: "w1", name: "Chiếc laptop mới", cost: 10000000 }];

  it("báo đúng mốc 50% khi số dư đạt 50% và không lặp lại ở lần kiểm tra sau", () => {
    const first = evaluateSavingsMilestones(5000000, items, new Set());
    expect(first.notifications).toHaveLength(1);
    expect(first.notifications[0].milestone).toBe(50);
    expect(first.notifications[0].message).toContain("50%");

    const second = evaluateSavingsMilestones(
      5500000,
      items,
      new Set(first.newKeys)
    );
    expect(second.notifications).toHaveLength(0);
  });

  it("báo mốc 75% và 100% khi số dư tăng dần qua từng ngưỡng", () => {
    const at75 = evaluateSavingsMilestones(
      7500000,
      items,
      new Set(["w1:50"])
    );
    expect(at75.notifications[0].milestone).toBe(75);

    const at100 = evaluateSavingsMilestones(
      12000000,
      items,
      new Set(["w1:50", "w1:75"])
    );
    expect(at100.notifications[0].milestone).toBe(100);
  });

  it("nhảy thẳng lên 100% thì chỉ phát 1 thông báo 100% và đánh dấu cả 3 mốc đã báo", () => {
    const res = evaluateSavingsMilestones(15000000, items, new Set());
    expect(res.notifications).toHaveLength(1);
    expect(res.notifications[0].milestone).toBe(100);
    expect(res.newKeys).toEqual(["w1:50", "w1:75", "w1:100"]);
  });

  it("không phát thông báo khi số dư âm hoặc bằng 0", () => {
    const res = evaluateSavingsMilestones(-100000, items, new Set());
    expect(res.notifications).toHaveLength(0);
  });
});

describe("getMonthlyExpenseBreakdown & wishlistSchema", () => {
  it("chỉ tổng hợp chi tiêu trong tháng hiện tại và tính đúng tỉ lệ phần trăm", () => {
    const now = new Date(2026, 10, 29); // 29/11/2026
    const slices = getMonthlyExpenseBreakdown(
      [
        { amount: 300000, type: "EXPENSE", category: "FOOD", date: new Date(2026, 10, 10) },
        { amount: 100000, type: "EXPENSE", category: "TRANSPORT", date: new Date(2026, 10, 12) },
        { amount: 5000000, type: "INCOME", category: "SALARY", date: new Date(2026, 10, 2) },
        { amount: 900000, type: "EXPENSE", category: "BILLS", date: new Date(2026, 9, 15) }, // tháng 10
      ],
      now
    );

    expect(slices).toHaveLength(2);
    expect(slices[0]).toMatchObject({ category: "FOOD", amount: 300000, percentage: 75 });
    expect(slices[1]).toMatchObject({ category: "TRANSPORT", amount: 100000, percentage: 25 });
  });

  it("wishlistSchema từ chối giá âm hoặc tên rỗng", () => {
    expect(
      wishlistSchema.safeParse({ name: "", cost: -1000, priority: "HIGH" }).success
    ).toBe(false);
    expect(
      wishlistSchema.safeParse({ name: "Tai nghe", cost: "1500000", priority: "LOW" }).success
    ).toBe(true);
  });
});