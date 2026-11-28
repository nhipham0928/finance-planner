import type { Category, Prisma, TransactionType } from "@/generated/prisma/client";
import { CATEGORIES, TRANSACTION_TYPES } from "@/lib/validations";

export type PeriodFilter = "all" | "this-month" | "last-month";

export interface TransactionFilterParams {
  period: PeriodFilter;
  category: Category | "ALL";
  type: TransactionType | "ALL";
  q: string;
}

export interface RawSearchParams {
  period?: string | string[];
  category?: string | string[];
  type?: string | string[];
  q?: string | string[];
}

function firstParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function getDateRange(
  period: PeriodFilter,
  now: Date = new Date()
): { gte: Date; lt: Date } | null {
  const year = now.getFullYear();
  const month = now.getMonth();

  if (period === "this-month") {
    return {
      gte: new Date(year, month, 1, 0, 0, 0, 0),
      lt: new Date(year, month + 1, 1, 0, 0, 0, 0),
    };
  }

  if (period === "last-month") {
    return {
      gte: new Date(year, month - 1, 1, 0, 0, 0, 0),
      lt: new Date(year, month, 1, 0, 0, 0, 0),
    };
  }

  return null;
}

export function parseTransactionFilters(
  raw: RawSearchParams
): TransactionFilterParams {
  const periodRaw = firstParam(raw.period);
  const period: PeriodFilter =
    periodRaw === "this-month" || periodRaw === "last-month"
      ? periodRaw
      : "all";

  const categoryRaw = firstParam(raw.category);
  const category: Category | "ALL" =
    categoryRaw && (CATEGORIES as readonly string[]).includes(categoryRaw)
      ? (categoryRaw as Category)
      : "ALL";

  const typeRaw = firstParam(raw.type);
  const type: TransactionType | "ALL" =
    typeRaw && (TRANSACTION_TYPES as readonly string[]).includes(typeRaw)
      ? (typeRaw as TransactionType)
      : "ALL";

  const q = (firstParam(raw.q) ?? "").trim();

  return { period, category, type, q };
}

export function buildTransactionWhere(
  userId: string,
  filters: TransactionFilterParams,
  now: Date = new Date()
): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = { userId };

  const dateRange = getDateRange(filters.period, now);
  if (dateRange) {
    where.date = dateRange;
  }

  if (filters.category !== "ALL") {
    where.category = filters.category;
  }

  if (filters.type !== "ALL") {
    where.type = filters.type;
  }

  if (filters.q.length > 0) {
    where.description = {
      contains: filters.q,
      mode: "insensitive",
    };
  }

  return where;
}