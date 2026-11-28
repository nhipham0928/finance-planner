"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import {
  formatVND,
  type MonthlyComparisonReport,
} from "@/lib/finance";
import { Badge } from "@/components/ui/badge";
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

const chartConfig: ChartConfig = {
  income: {
    label: "Thu nhập",
    color: "#10b981",
  },
  expense: {
    label: "Chi tiêu",
    color: "#f43f5e",
  },
};

function formatCompactVND(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}tr`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}k`;
  }
  return String(value);
}

export function MonthlyComparisonChart({
  report,
}: {
  report: MonthlyComparisonReport;
}) {
  const { months, expenseChangePercent, currentExpense, previousExpense } =
    report;

  const hasData = months.some((m) => m.income > 0 || m.expense > 0);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>So sánh thu chi 6 tháng gần nhất</CardTitle>
          <CardDescription>
            Tháng này chi {formatVND(currentExpense)} so với tháng trước{" "}
            {formatVND(previousExpense)}
          </CardDescription>
        </div>

        {expenseChangePercent !== null && (
          <Badge
            variant={
              expenseChangePercent > 0
                ? "destructive"
                : expenseChangePercent < 0
                  ? "secondary"
                  : "outline"
            }
            className="gap-1"
          >
            {expenseChangePercent > 0 ? (
              <TrendingUp className="size-3.5" />
            ) : expenseChangePercent < 0 ? (
              <TrendingDown className="size-3.5" />
            ) : (
              <Minus className="size-3.5" />
            )}
            Chi tiêu {expenseChangePercent > 0 ? "+" : ""}
            {expenseChangePercent}% so với tháng trước
          </Badge>
        )}
      </CardHeader>

      <CardContent>
        {!hasData ? (
          <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
            Chưa có dữ liệu giao dịch trong 6 tháng gần nhất.
          </div>
        ) : (
          <div className="space-y-3">
            <ChartContainer
              config={chartConfig}
              className="h-[260px] w-full"
            >
              <BarChart data={months} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tickFormatter={formatCompactVND}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <div className="flex w-full items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {name === "income" ? "Thu nhập" : "Chi tiêu"}
                          </span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatVND(Number(value))}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="income"
                  fill="var(--color-income)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="expense"
                  fill="var(--color-expense)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>

            <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-sm bg-emerald-500"
                  aria-hidden="true"
                />
                <span>Thu nhập</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-sm bg-rose-500"
                  aria-hidden="true"
                />
                <span>Chi tiêu</span>
              </div>
            </div>

            <table className="sr-only">
              <caption>Bảng so sánh thu chi 6 tháng gần nhất</caption>
              <thead>
                <tr>
                  <th scope="col">Tháng</th>
                  <th scope="col">Thu nhập</th>
                  <th scope="col">Chi tiêu</th>
                  <th scope="col">Chênh lệch</th>
                </tr>
              </thead>
              <tbody>
                {months.map((m) => (
                  <tr key={m.monthKey}>
                    <td>{m.label}</td>
                    <td>{formatVND(m.income)}</td>
                    <td>{formatVND(m.expense)}</td>
                    <td>{formatVND(m.net)}</td>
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