"use client";

import { Pie, PieChart } from "recharts";
import type { Category } from "@/generated/prisma/client";
import {
  CATEGORY_LABELS,
  formatVND,
  type ExpenseCategorySlice,
} from "@/lib/finance";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const CATEGORY_COLORS: Record<Category, string> = {
  FOOD: "#f97316",
  TRANSPORT: "#0ea5e9",
  ENTERTAINMENT: "#a855f7",
  SHOPPING: "#ec4899",
  BILLS: "#ef4444",
  SALARY: "#10b981",
  INVESTMENT: "#14b8a6",
  OTHER: "#64748b",
};

const chartConfig: ChartConfig = {
  amount: { label: "Chi tiêu" },
  FOOD: { label: CATEGORY_LABELS.FOOD, color: CATEGORY_COLORS.FOOD },
  TRANSPORT: {
    label: CATEGORY_LABELS.TRANSPORT,
    color: CATEGORY_COLORS.TRANSPORT,
  },
  ENTERTAINMENT: {
    label: CATEGORY_LABELS.ENTERTAINMENT,
    color: CATEGORY_COLORS.ENTERTAINMENT,
  },
  SHOPPING: {
    label: CATEGORY_LABELS.SHOPPING,
    color: CATEGORY_COLORS.SHOPPING,
  },
  BILLS: { label: CATEGORY_LABELS.BILLS, color: CATEGORY_COLORS.BILLS },
  SALARY: { label: CATEGORY_LABELS.SALARY, color: CATEGORY_COLORS.SALARY },
  INVESTMENT: {
    label: CATEGORY_LABELS.INVESTMENT,
    color: CATEGORY_COLORS.INVESTMENT,
  },
  OTHER: { label: CATEGORY_LABELS.OTHER, color: CATEGORY_COLORS.OTHER },
};

export function ExpensePieChart({
  data,
  monthLabel,
}: {
  data: ExpenseCategorySlice[];
  monthLabel: string;
}) {
  const total = data.reduce((sum, item) => sum + item.amount, 0);

  const chartData = data.map((item) => ({
    ...item,
    fill: CATEGORY_COLORS[item.category],
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chi tiêu tháng này</CardTitle>
        <CardDescription>
          Tỉ lệ theo danh mục trong {monthLabel} (Tổng: {formatVND(total)})
        </CardDescription>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
            Chưa có khoản chi tiêu nào trong tháng này.
          </div>
        ) : (
          <div className="space-y-4">
            <ChartContainer
              config={chartConfig}
              className="mx-auto aspect-square max-h-[240px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name) => {
                        const key = String(name) as Category;
                        const label = CATEGORY_LABELS[key] ?? String(name);
                        return (
                          <div className="flex w-full items-center justify-between gap-4">
                            <span className="text-muted-foreground">
                              {label}
                            </span>
                            <span className="font-mono font-medium tabular-nums">
                              {formatVND(Number(value))}
                            </span>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <Pie
                  data={chartData}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={52}
                  strokeWidth={2}
                />
              </PieChart>
            </ChartContainer>

            {/* Chú thích trực quan kèm tỉ lệ */}
            <ul className="space-y-1.5 text-sm">
              {data.map((slice) => (
                <li
                  key={slice.category}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[slice.category] }}
                      aria-hidden="true"
                    />
                    <span>{slice.label}</span>
                  </div>
                  <span className="text-muted-foreground tabular-nums">
                    {formatVND(slice.amount)} ({slice.percentage}%)
                  </span>
                </li>
              ))}
            </ul>

            {/* Bảng số liệu thay thế dành riêng cho trình đọc màn hình */}
            <table className="sr-only">
              <caption>
                Bảng tỉ lệ chi tiêu theo danh mục trong {monthLabel}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Danh mục</th>
                  <th scope="col">Số tiền</th>
                  <th scope="col">Tỉ lệ</th>
                </tr>
              </thead>
              <tbody>
                {data.map((slice) => (
                  <tr key={slice.category}>
                    <td>{slice.label}</td>
                    <td>{formatVND(slice.amount)}</td>
                    <td>{slice.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}