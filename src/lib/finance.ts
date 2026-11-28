import type { Category, Priority, TransactionType } from "@/generated/prisma/client";

export const CATEGORY_LABELS: Record<Category, string> = {
  FOOD: "Ăn uống",
  TRANSPORT: "Di chuyển",
  ENTERTAINMENT: "Giải trí",
  SHOPPING: "Mua sắm",
  BILLS: "Hóa đơn",
  SALARY: "Lương",
  INVESTMENT: "Đầu tư",
  OTHER: "Khác",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Thấp",
  MEDIUM: "Trung bình",
  HIGH: "Cao",
};

export const TYPE_LABELS: Record<TransactionType, string> = {
  INCOME: "Thu nhập",
  EXPENSE: "Chi tiêu",
};

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateVN(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function calculateSummary(
  transactions: Array<{ amount: number; type: TransactionType }>
) {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    if (tx.type === "INCOME") {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  };
}

export function calculateWishlistProgress(balance: number, cost: number): number {
  if (cost <= 0 || balance <= 0) return 0;
  const percent = (balance / cost) * 100;
  return Math.min(100, Math.max(0, Math.round(percent)));
}

export const MILESTONE_THRESHOLDS = [50, 75, 100] as const;
export type MilestoneThreshold = (typeof MILESTONE_THRESHOLDS)[number];

export interface MilestoneNotification {
  itemId: string;
  itemName: string;
  milestone: MilestoneThreshold;
  message: string;
}

export interface ExpenseCategorySlice {
  category: Category;
  label: string;
  amount: number;
  percentage: number;
}

/**
 * Hàm thuần: tổng hợp chi tiêu theo danh mục trong tháng hiện tại (cho biểu đồ tròn).
 */
export function getMonthlyExpenseBreakdown(
  transactions: Array<{
    amount: number;
    type: TransactionType;
    category: Category;
    date: Date;
  }>,
  now: Date = new Date()
): ExpenseCategorySlice[] {
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);

  const totals = new Map<Category, number>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== "EXPENSE") continue;
    if (tx.date < start || tx.date >= end) continue;
    totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
    grandTotal += tx.amount;
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .map(([category, amount]) => ({
      category,
      label: CATEGORY_LABELS[category],
      amount,
      percentage: Math.round((amount / grandTotal) * 1000) / 10,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Hàm thuần: xác định các mốc tiết kiệm mới đạt (50%, 75%, 100%) chưa từng thông báo.
 * Nếu cùng lúc vượt nhiều mốc (vd từ 0% lên 100%), chỉ báo mốc cao nhất và đánh dấu toàn bộ mốc đã qua.
 */
export function evaluateSavingsMilestones(
  balance: number,
  items: Array<{ id: string; name: string; cost: number }>,
  notifiedKeys: ReadonlySet<string>
): {
  notifications: MilestoneNotification[];
  newKeys: string[];
} {
  if (balance <= 0) {
    return { notifications: [], newKeys: [] };
  }

  const notifications: MilestoneNotification[] = [];
  const newKeys: string[] = [];

  for (const item of items) {
    if (item.cost <= 0) continue;
    const progress = (balance / item.cost) * 100;

    const newlyReached = MILESTONE_THRESHOLDS.filter(
      (threshold) =>
        progress >= threshold && !notifiedKeys.has(`${item.id}:${threshold}`)
    );

    if (newlyReached.length === 0) continue;

    for (const threshold of newlyReached) {
      newKeys.push(`${item.id}:${threshold}`);
    }

    const highest = newlyReached[newlyReached.length - 1];
    notifications.push({
      itemId: item.id,
      itemName: item.name,
      milestone: highest,
      message: `Bạn đã tiết kiệm được ${highest}% cho ${item.name}!`,
    });
  }

  return { notifications, newKeys };
}

export interface MonthlyComparisonPoint {
  monthKey: string; // YYYY-MM
  label: string; // T11/26
  income: number;
  expense: number;
  net: number;
}

export interface MonthlyComparisonReport {
  months: MonthlyComparisonPoint[];
  currentExpense: number;
  previousExpense: number;
  expenseChangePercent: number | null; // null nếu tháng trước chi = 0
}

/**
 * Hàm thuần: tổng hợp Thu/Chi của N tháng gần nhất (mặc định 6 tháng)
 * và tính % thay đổi chi tiêu tháng này so với tháng trước.
 */
export function getMonthlyComparison(
  transactions: Array<{
    amount: number;
    type: TransactionType;
    date: Date;
  }>,
  monthsCount = 6,
  now: Date = new Date()
): MonthlyComparisonReport {
  const safeCount = Math.max(2, monthsCount);
  const buckets = new Map<string, MonthlyComparisonPoint>();
  const orderedKeys: string[] = [];

  for (let i = safeCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const monthKey = `${year}-${String(month).padStart(2, "0")}`;
    const label = `T${month}/${String(year).slice(-2)}`;

    orderedKeys.push(monthKey);
    buckets.set(monthKey, {
      monthKey,
      label,
      income: 0,
      expense: 0,
      net: 0,
    });
  }

  for (const tx of transactions) {
    const year = tx.date.getFullYear();
    const month = tx.date.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, "0")}`;
    const bucket = buckets.get(key);
    if (!bucket) continue;

    if (tx.type === "INCOME") {
      bucket.income += tx.amount;
    } else {
      bucket.expense += tx.amount;
    }
    bucket.net = bucket.income - bucket.expense;
  }

  const months = orderedKeys.map((k) => buckets.get(k)!);
  const currentExpense = months[months.length - 1]?.expense ?? 0;
  const previousExpense = months[months.length - 2]?.expense ?? 0;

  const expenseChangePercent =
    previousExpense > 0
      ? Math.round(((currentExpense - previousExpense) / previousExpense) * 1000) /
        10
      : null;

  return {
    months,
    currentExpense,
    previousExpense,
    expenseChangePercent,
  };
}