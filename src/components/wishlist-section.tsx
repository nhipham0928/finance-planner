"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  PRIORITY_LABELS,
  calculateWishlistProgress,
  formatVND,
} from "@/lib/finance";
import { deleteWishlistItem } from "@/app/actions/wishlist";
import {
  WishlistFormDialog,
  type SerializableWishlistItem,
} from "@/components/wishlist-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function DeleteWishlistButton({ id, name }: { id: string; name: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm(`Xóa "${name}" khỏi wishlist?`)) return;

    startTransition(async () => {
      const res = await deleteWishlistItem(id);
      if (res.ok) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-7 text-muted-foreground hover:text-destructive"
      disabled={isPending}
      onClick={handleDelete}
      aria-label={`Xóa mục tiêu ${name}`}
    >
      <Trash2 className="size-3.5" />
    </Button>
  );
}

export function WishlistSection({
  items,
  balance,
}: {
  items: SerializableWishlistItem[];
  balance: number;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <CardTitle>Wishlist mục tiêu</CardTitle>
          <CardDescription>Tiến độ theo số dư hiện tại</CardDescription>
        </div>
        <WishlistFormDialog />
      </CardHeader>

      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">
            Chưa có mục tiêu nào. Hãy thêm món đồ mơ ước đầu tiên!
          </div>
        ) : (
          items.map((item) => {
            const progress = calculateWishlistProgress(balance, item.cost);
            return (
              <div key={item.id} className="space-y-1.5 rounded-lg border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-tight">
                      {item.name}
                    </p>
                    <Badge
                      variant={
                        item.priority === "HIGH"
                          ? "default"
                          : item.priority === "MEDIUM"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      Ưu tiên: {PRIORITY_LABELS[item.priority]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <WishlistFormDialog item={item} />
                    <DeleteWishlistButton id={item.id} name={item.name} />
                  </div>
                </div>

                <Progress
                  value={progress}
                  aria-label={`Tiến độ tiết kiệm cho ${item.name}: ${progress}%`}
                />

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {progress}%
                  </span>
                  <span>{formatVND(item.cost)}</span>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}