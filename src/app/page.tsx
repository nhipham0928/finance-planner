import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  calculateSummary,
  calculateWishlistProgress,
  formatDateVN,
  formatVND,
} from "@/lib/finance";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

async function DashboardContent() {
  const demoUser = await prisma.user.findUnique({
    where: { email: "demo@financeplanner.local" },
  });

  if (!demoUser) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Chưa có dữ liệu mẫu</CardTitle>
          <CardDescription>
            Hãy chạy lệnh <code>npx prisma db seed</code> để khởi tạo dữ liệu.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const [transactions, wishlistItems] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: demoUser.id },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    }),
    prisma.wishlistItem.findMany({
      where: { userId: demoUser.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const { totalIncome, totalExpense, balance } = calculateSummary(transactions);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="border-primary/40">
          <CardHeader className="pb-2">
            <CardDescription>Số dư hiện tại</CardDescription>
            <CardTitle
              className={`text-3xl font-bold ${
                balance < 0 ? "text-destructive" : "text-primary"
              }`}
            >
              {formatVND(balance)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Tổng thu − Tổng chi ({transactions.length} giao dịch)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tổng thu nhập</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 dark:text-emerald-400">
              +{formatVND(totalIncome)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Tất cả khoản thu đã ghi nhận</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tổng chi tiêu</CardDescription>
            <CardTitle className="text-2xl text-rose-600 dark:text-rose-400">
              -{formatVND(totalExpense)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Tất cả khoản chi đã ghi nhận</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Giao dịch gần đây</CardTitle>
            <CardDescription>Dữ liệu đọc trực tiếp từ Neon PostgreSQL</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ngày</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Danh mục</TableHead>
                  <TableHead className="text-right">Số tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDateVN(tx.date)}
                    </TableCell>
                    <TableCell className="font-medium">{tx.description}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{CATEGORY_LABELS[tx.category]}</Badge>
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold whitespace-nowrap ${
                        tx.type === "INCOME"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {tx.type === "INCOME" ? "+" : "-"}
                      {formatVND(tx.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Wishlist mục tiêu</CardTitle>
            <CardDescription>Tiến độ dựa trên số dư hiện tại</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {wishlistItems.map((item) => {
              const progress = calculateWishlistProgress(balance, item.cost);
              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{item.name}</span>
                    <Badge variant="outline">{PRIORITY_LABELS[item.priority]}</Badge>
                  </div>
                  <Progress value={progress} aria-label={`Tiến độ ${item.name}`} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{progress}%</span>
                    <span>{formatVND(item.cost)}</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <header className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Finance Planner</h1>
          <p className="text-sm text-muted-foreground">
            Quản lý thu chi và tiết kiệm mục tiêu cá nhân
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-muted-foreground">
            Đang tải dữ liệu tài chính...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}