import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, UnauthorizedError } from "@/lib/auth-user";
import { parseTransactionsCsv, transactionsToCsv } from "@/lib/csv";
import { buildTransactionWhere, parseTransactionFilters } from "@/lib/filters";

const MAX_FILE_BYTES = 1024 * 1024; // 1MB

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

    const transactions = await prisma.transaction.findMany({
      where: buildTransactionWhere(user.id, filters),
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    const csv = transactionsToCsv(transactions);
    const today = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="finance-planner-${today}.csv"`,
      },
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

    console.error("GET /api/transactions/csv error:", error);
    return NextResponse.json(
      { error: "Không thể xuất file CSV." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng chọn một file CSV để nhập." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "File CSV rỗng." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File CSV vượt quá giới hạn 1MB." },
        { status: 400 }
      );
    }

    const text = await file.text();
    const parsed = parseTransactionsCsv(text);

    if (!parsed.ok) {
      return NextResponse.json(
        {
          error: "Định dạng CSV không hợp lệ.",
          details: parsed.errors,
        },
        { status: 400 }
      );
    }

    await prisma.transaction.createMany({
      data: parsed.rows.map((row) => ({
        userId: user.id,
        amount: row.amount,
        description: row.description,
        type: row.type,
        category: row.category,
        date: new Date(`${row.date}T12:00:00`),
      })),
    });

    return NextResponse.json(
      {
        imported: parsed.rows.length,
        message: `Đã nhập thành công ${parsed.rows.length} giao dịch từ CSV.`,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { error: "Unauthorized. Vui lòng đăng nhập." },
        { status: 401 }
      );
    }
    console.error("POST /api/transactions/csv error:", error);
    return NextResponse.json(
      { error: "Không thể nhập file CSV." },
      { status: 500 }
    );
  }
}