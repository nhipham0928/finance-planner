import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/auth-user";
import {
  calculateSummary,
  formatVND,
  getMonthlyComparison,
  getMonthlyExpenseBreakdown,
} from "@/lib/finance";
import {
  buildTransactionWhere,
  parseTransactionFilters,
  type RawSearchParams,
} from "@/lib/filters";
import { CsvActions } from "@/components/csv-actions";
import { ExpensePieChart } from "@/components/expense-pie-chart";
import { MilestoneNotifier } from "@/components/milestone-notifier";
import { MonthlyComparisonChart } from "@/components/monthly-comparison-chart";
import { Navbar } from "@/components/navbar";
import { TransactionFilters } from "@/components/transaction-filters";
import {
  TransactionFormDialog,
  type SerializableTransaction,
} from "@/components/transaction-form-dialog";
import { TransactionTable } from "@/components/transaction-table";
import type { SerializableWishlistItem } from "@/components/wishlist-form-dialog";
import { WishlistSection } from "@/components/wishlist-section";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
    requirePageUser(),
    searchParams,
  ]);

  const filters = parseTransactionFilters(resolvedSearchParams);
  const where = buildTransactionWhere(user.id, filters);

  const [allTransactions, filteredTransactions, wishlistItems] =
    await Promise.all([
      prisma.transaction.findMany({
        where: { userId: user.id },
        select: { amount: true, type: true, category: true, date: true },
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

  const now = new Date();
  const monthLabel = `tháng ${now.getMonth() + 1}/${now.getFullYear()}`;
  const { totalIncome, totalExpense, balance } =
    calculateSummary(allTransactions);
  const expenseSlices = getMonthlyExpenseBreakdown(allTransactions, now);
  const monthlyReport = getMonthlyComparison(allTransactions, 6, now);

  const serializedTransactions: SerializableTransaction[] =
    filteredTransactions.map((tx) => ({
      id: tx.id,
      amount: tx.amount,
      description: tx.description,
      type: tx.type,
      category: tx.category,
      date: toDateInputValue(tx.date),
    }));

  const serializedWishlist: SerializableWishlistItem[] = wishlistItems.map(
    (item) => ({
      id: item.id,
      name: item.name,
      cost: item.cost,
      priority: item.priority,
    })
  );

  return (
    <>
      <Navbar name={user.name} email={user.email} />

      <main className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
        <MilestoneNotifier
          userId={user.id}
          balance={balance}
          items={serializedWishlist}
        />

        <section
          id="tong-quan"
          className="grid scroll-mt-24 gap-4 md:grid-cols-3"
        >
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

        <section id="so-sanh" className="scroll-mt-24">
          <MonthlyComparisonChart report={monthlyReport} />
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div id="giao-dich" className="scroll-mt-24 lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>Quản lý giao dịch</CardTitle>
                  <CardDescription>
                    Hiển thị {filteredTransactions.length} /{" "}
                    {allTransactions.length} giao dịch
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CsvActions />
                  <TransactionFormDialog />
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <TransactionFilters initialFilters={filters} />
                <TransactionTable transactions={serializedTransactions} />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <div id="chi-tieu" className="scroll-mt-24">
              <ExpensePieChart data={expenseSlices} monthLabel={monthLabel} />
            </div>
            <div id="wishlist" className="scroll-mt-24">
              <WishlistSection items={serializedWishlist} balance={balance} />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-muted-foreground">
          Đang tải dữ liệu tài chính...
        </div>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}