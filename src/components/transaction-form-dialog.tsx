"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Category, TransactionType } from "@/generated/prisma/client";
import { CATEGORY_LABELS } from "@/lib/finance";
import { CATEGORIES } from "@/lib/validations";
import {
  createTransaction,
  updateTransaction,
} from "@/app/actions/transactions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface SerializableTransaction {
  id: string;
  amount: number;
  description: string;
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
}

function getTodayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function TransactionFormDialog({
  transaction,
}: {
  transaction?: SerializableTransaction;
}) {
  const isEdit = Boolean(transaction);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? "EXPENSE"
  );
  const [category, setCategory] = useState<Category>(
    transaction?.category ?? "FOOD"
  );
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setType(transaction?.type ?? "EXPENSE");
      setCategory(transaction?.category ?? "FOOD");
      setFieldErrors({});
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("type", type);
    formData.set("category", category);

    startTransition(async () => {
      const result = isEdit
        ? await updateTransaction(transaction!.id, formData)
        : await createTransaction(formData);

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setFieldErrors({});
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Sửa giao dịch ${transaction?.description}`}
          >
            <Pencil className="size-4" />
          </Button>
        ) : (
          <Button type="button">
            <Plus className="mr-1.5 size-4" />
            Thêm giao dịch
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Chỉnh sửa giao dịch" : "Thêm giao dịch mới"}
          </DialogTitle>
          <DialogDescription>
            Số tiền nhập theo đơn vị VND (số nguyên dương).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="tx-type">Loại giao dịch</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as TransactionType)}
              >
                <SelectTrigger id="tx-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EXPENSE">Chi tiêu</SelectItem>
                  <SelectItem value="INCOME">Thu nhập</SelectItem>
                </SelectContent>
              </Select>
              {fieldErrors.type?.[0] && (
                <p className="text-xs text-destructive">{fieldErrors.type[0]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tx-category">Danh mục</Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as Category)}
              >
                <SelectTrigger id="tx-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldErrors.category?.[0] && (
                <p className="text-xs text-destructive">
                  {fieldErrors.category[0]}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-amount">Số tiền (VND)</Label>
            <Input
              id="tx-amount"
              name="amount"
              type="number"
              min={1}
              step={1000}
              defaultValue={transaction?.amount ?? ""}
              placeholder="Ví dụ: 55000"
              aria-invalid={Boolean(fieldErrors.amount)}
            />
            {fieldErrors.amount?.[0] && (
              <p className="text-xs text-destructive">{fieldErrors.amount[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-description">Mô tả (1–120 ký tự)</Label>
            <Input
              id="tx-description"
              name="description"
              maxLength={120}
              defaultValue={transaction?.description ?? ""}
              placeholder="Ví dụ: Cơm trưa văn phòng"
              aria-invalid={Boolean(fieldErrors.description)}
            />
            {fieldErrors.description?.[0] && (
              <p className="text-xs text-destructive">
                {fieldErrors.description[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-date">Ngày giao dịch</Label>
            <Input
              id="tx-date"
              name="date"
              type="date"
              defaultValue={transaction?.date ?? getTodayString()}
              aria-invalid={Boolean(fieldErrors.date)}
            />
            {fieldErrors.date?.[0] && (
              <p className="text-xs text-destructive">{fieldErrors.date[0]}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo giao dịch"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}