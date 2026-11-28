import { z } from "zod";

export const TRANSACTION_TYPES = ["INCOME", "EXPENSE"] as const;

export const CATEGORIES = [
  "FOOD",
  "TRANSPORT",
  "ENTERTAINMENT",
  "SHOPPING",
  "BILLS",
  "SALARY",
  "INVESTMENT",
  "OTHER",
] as const;

export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;

export const transactionSchema = z.object({
  amount: z.coerce
    .number({ error: "Số tiền không hợp lệ" })
    .int({ error: "Số tiền phải là số nguyên (VND)" })
    .positive({ error: "Số tiền phải lớn hơn 0" }),
  description: z
    .string({ error: "Vui lòng nhập mô tả" })
    .trim()
    .min(1, { error: "Mô tả không được để trống" })
    .max(120, { error: "Mô tả tối đa 120 ký tự" }),
  type: z.enum(TRANSACTION_TYPES, {
    error: "Loại giao dịch không hợp lệ",
  }),
  category: z.enum(CATEGORIES, {
    error: "Danh mục không hợp lệ",
  }),
  date: z
    .string({ error: "Vui lòng chọn ngày" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Ngày phải có định dạng YYYY-MM-DD" })
    .refine((val) => !Number.isNaN(Date.parse(`${val}T12:00:00`)), {
      error: "Ngày không hợp lệ",
    }),
});

export type TransactionInput = z.infer<typeof transactionSchema>;

export function parseTransactionFormData(formData: FormData) {
  const raw = {
    amount: formData.get("amount"),
    description: formData.get("description"),
    type: formData.get("type"),
    category: formData.get("category"),
    date: formData.get("date"),
  };

  const result = transactionSchema.safeParse(raw);
  if (!result.success) {
    const flattened = z.flattenError(result.error);
    return {
      success: false as const,
      fieldErrors: flattened.fieldErrors,
    };
  }

  return {
    success: true as const,
    data: result.data,
  };
}

export const wishlistSchema = z.object({
  name: z
    .string({ error: "Vui lòng nhập tên món đồ" })
    .trim()
    .min(1, { error: "Tên món đồ không được để trống" })
    .max(100, { error: "Tên món đồ tối đa 100 ký tự" }),
  cost: z.coerce
    .number({ error: "Giá không hợp lệ" })
    .int({ error: "Giá phải là số nguyên (VND)" })
    .positive({ error: "Giá phải lớn hơn 0" }),
  priority: z.enum(PRIORITIES, {
    error: "Mức ưu tiên không hợp lệ",
  }),
});

export type WishlistInput = z.infer<typeof wishlistSchema>;

export function parseWishlistFormData(formData: FormData) {
  const raw = {
    name: formData.get("name"),
    cost: formData.get("cost"),
    priority: formData.get("priority"),
  };

  const result = wishlistSchema.safeParse(raw);
  if (!result.success) {
    const flattened = z.flattenError(result.error);
    return {
      success: false as const,
      fieldErrors: flattened.fieldErrors,
    };
  }

  return {
    success: true as const,
    data: result.data,
  };
}