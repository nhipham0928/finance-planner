"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Priority } from "@/generated/prisma/client";
import { PRIORITY_LABELS } from "@/lib/finance";
import { PRIORITIES } from "@/lib/validations";
import {
  createWishlistItem,
  updateWishlistItem,
} from "@/app/actions/wishlist";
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

export interface SerializableWishlistItem {
  id: string;
  name: string;
  cost: number;
  priority: Priority;
}

export function WishlistFormDialog({
  item,
}: {
  item?: SerializableWishlistItem;
}) {
  const isEdit = Boolean(item);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [priority, setPriority] = useState<Priority>(
    item?.priority ?? "MEDIUM"
  );
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setPriority(item?.priority ?? "MEDIUM");
      setFieldErrors({});
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("priority", priority);

    startTransition(async () => {
      const result = isEdit
        ? await updateWishlistItem(item!.id, formData)
        : await createWishlistItem(formData);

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
            className="size-7"
            aria-label={`Sửa mục tiêu ${item?.name}`}
          >
            <Pencil className="size-3.5" />
          </Button>
        ) : (
          <Button type="button" size="sm" variant="outline">
            <Plus className="mr-1 size-4" />
            Thêm mục tiêu
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Chỉnh sửa mục tiêu" : "Thêm mục tiêu tiết kiệm"}
          </DialogTitle>
          <DialogDescription>
            Tiến độ sẽ tự động tính theo số dư hiện tại của bạn.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="wl-name">Tên món đồ</Label>
            <Input
              id="wl-name"
              name="name"
              maxLength={100}
              defaultValue={item?.name ?? ""}
              placeholder="Ví dụ: Chiếc laptop mới"
              aria-invalid={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name?.[0] && (
              <p className="text-xs text-destructive">{fieldErrors.name[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wl-cost">Giá mục tiêu (VND)</Label>
            <Input
              id="wl-cost"
              name="cost"
              type="number"
              min={1}
              step={10000}
              defaultValue={item?.cost ?? ""}
              placeholder="Ví dụ: 15000000"
              aria-invalid={Boolean(fieldErrors.cost)}
            />
            {fieldErrors.cost?.[0] && (
              <p className="text-xs text-destructive">{fieldErrors.cost[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wl-priority">Mức ưu tiên</Label>
            <Select
              value={priority}
              onValueChange={(v) => setPriority(v as Priority)}
            >
              <SelectTrigger id="wl-priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.priority?.[0] && (
              <p className="text-xs text-destructive">
                {fieldErrors.priority[0]}
              </p>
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
              {isPending ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm mới"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}