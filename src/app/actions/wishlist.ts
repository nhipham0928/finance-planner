"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-user";
import { parseWishlistFormData } from "@/lib/validations";
import type { ActionResult } from "@/app/actions/transactions";

export async function createWishlistItem(
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = parseWishlistFormData(formData);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Vui lòng kiểm tra lại thông tin món đồ.",
        fieldErrors: parsed.fieldErrors,
      };
    }

    await prisma.wishlistItem.create({
      data: {
        userId: user.id,
        name: parsed.data.name,
        cost: parsed.data.cost,
        priority: parsed.data.priority,
      },
    });

    revalidatePath("/");
    return { ok: true, message: "Đã thêm món đồ vào wishlist." };
  } catch (error) {
    console.error("createWishlistItem error:", error);
    return { ok: false, message: "Không thể thêm món đồ. Vui lòng thử lại." };
  }
}

export async function updateWishlistItem(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = parseWishlistFormData(formData);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Vui lòng kiểm tra lại thông tin món đồ.",
        fieldErrors: parsed.fieldErrors,
      };
    }

    const updated = await prisma.wishlistItem.updateMany({
      where: { id, userId: user.id },
      data: {
        name: parsed.data.name,
        cost: parsed.data.cost,
        priority: parsed.data.priority,
      },
    });

    if (updated.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy món đồ hoặc bạn không có quyền sửa.",
      };
    }

    revalidatePath("/");
    return { ok: true, message: "Đã cập nhật wishlist." };
  } catch (error) {
    console.error("updateWishlistItem error:", error);
    return { ok: false, message: "Không thể cập nhật wishlist." };
  }
}

export async function deleteWishlistItem(id: string): Promise<ActionResult> {
  try {
    const user = await requireUser();

    const deleted = await prisma.wishlistItem.deleteMany({
      where: { id, userId: user.id },
    });

    if (deleted.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy món đồ hoặc bạn không có quyền xóa.",
      };
    }

    revalidatePath("/");
    return { ok: true, message: "Đã xóa món đồ khỏi wishlist." };
  } catch (error) {
    console.error("deleteWishlistItem error:", error);
    return { ok: false, message: "Không thể xóa món đồ." };
  }
}