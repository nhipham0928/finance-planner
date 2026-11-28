import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, UnauthorizedError } from "@/lib/auth-user";
import { buildTransactionWhere, parseTransactionFilters } from "@/lib/filters";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);

    const filters = parseTransactionFilters({
      period: searchParams.get("period") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      q: searchParams.get("q") ?? undefined,
    });

    const where = buildTransactionWhere(user.id, filters);

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { error: "Unauthorized. Vui lòng đăng nhập." },
        { status: 401 }
      );
    }

    if (typeof error === "object" && error !== null && "digest" in error) {
      throw error;
    }

    console.error("GET /api/transactions error:", error);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi tải giao dịch." },
      { status: 500 }
    );
  }
}