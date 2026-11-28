"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-user";
import { parseTransactionFormData } from "@/lib/validations";

export interface ActionResult {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

export async function createTransaction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = parseTransactionFormData(formData);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Vui lòng kiểm tra lại thông tin giao dịch.",
        fieldErrors: parsed.fieldErrors,
      };
    }

    await prisma.transaction.create({
      data: {
        userId: user.id,
        amount: parsed.data.amount,
        description: parsed.data.description,
        type: parsed.data.type,
        category: parsed.data.category,
        date: new Date(`${parsed.data.date}T12:00:00`),
      },
    });

    revalidatePath("/");
    return { ok: true, message: "Đã thêm giao dịch mới." };
  } catch (error) {
    console.error("createTransaction error:", error);
    return { ok: false, message: "Không thể thêm giao dịch. Vui lòng thử lại." };
  }
}

export async function updateTransaction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = parseTransactionFormData(formData);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Vui lòng kiểm tra lại thông tin giao dịch.",
        fieldErrors: parsed.fieldErrors,
      };
    }

    const updated = await prisma.transaction.updateMany({
      where: { id, userId: user.id },
      data: {
        amount: parsed.data.amount,
        description: parsed.data.description,
        type: parsed.data.type,
        category: parsed.data.category,
        date: new Date(`${parsed.data.date}T12:00:00`),
      },
    });

    if (updated.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy giao dịch hoặc bạn không có quyền sửa.",
      };
    }

    revalidatePath("/");
    return { ok: true, message: "Đã cập nhật giao dịch." };
  } catch (error) {
    console.error("updateTransaction error:", error);
    return { ok: false, message: "Không thể cập nhật giao dịch." };
  }
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  try {
    const user = await requireUser();

    const deleted = await prisma.transaction.deleteMany({
      where: { id, userId: user.id },
    });

    if (deleted.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy giao dịch hoặc bạn không có quyền xóa.",
      };
    }

    revalidatePath("/");
    return { ok: true, message: "Đã xóa giao dịch." };
  } catch (error) {
    console.error("deleteTransaction error:", error);
    return { ok: false, message: "Không thể xóa giao dịch." };
  }
}