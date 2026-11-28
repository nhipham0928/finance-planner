import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-user";
import {
  PRIORITY_LABELS,
  calculateSummary,
  calculateWishlistProgress,
  formatVND,
} from "@/lib/finance";
import {
  buildTransactionWhere,
  parseTransactionFilters,
  type RawSearchParams,
} from "@/lib/filters";
import { ThemeToggle } from "@/components/theme-toggle";
import { TransactionFilters } from "@/components/transaction-filters";
import {
  TransactionFormDialog,
  type SerializableTransaction,
} from "@/components/transaction-form-dialog";
import { TransactionTable } from "@/components/transaction-table";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const [user, resolvedSearchParams] = await Promise.all([
    requireUser(),
    searchParams,
  ]);

  const filters = parseTransactionFilters(resolvedSearchParams);
  const where = buildTransactionWhere(user.id, filters);

  const [allTransactions, filteredTransactions, wishlistItems] =
    await Promise.all([
      prisma.transaction.findMany({
        where: { userId: user.id },
        select: { amount: true, type: true },
      }),
      prisma.transaction.findMany({
        where,
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
      prisma.wishlistItem.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const { totalIncome, totalExpense, balance } = calculateSummary(allTransactions);

  const serializedTransactions: SerializableTransaction[] =
    filteredTransactions.map((tx) => ({
      id: tx.id,
      amount: tx.amount,
      description: tx.description,
      type: tx.type,
      category: tx.category,
      date: toDateInputValue(tx.date),
    }));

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
              Tổng thu − Tổng chi ({allTransactions.length} giao dịch)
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
            <p className="text-xs text-muted-foreground">Tất cả khoản thu</p>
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
            <p className="text-xs text-muted-foreground">Tất cả khoản chi</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Quản lý giao dịch</CardTitle>
              <CardDescription>
                Hiển thị {filteredTransactions.length} / {allTransactions.length}{" "}
                giao dịch
              </CardDescription>
            </div>
            <TransactionFormDialog />
          </CardHeader>

          <CardContent className="space-y-4">
            <TransactionFilters initialFilters={filters} />
            <TransactionTable transactions={serializedTransactions} />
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
                    <Badge variant="outline">
                      {PRIORITY_LABELS[item.priority]}
                    </Badge>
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

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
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
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}