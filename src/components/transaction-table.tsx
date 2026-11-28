"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_LABELS, formatDateVN, formatVND } from "@/lib/finance";
import { deleteTransaction } from "@/app/actions/transactions";
import {
  TransactionFormDialog,
  type SerializableTransaction,
} from "@/components/transaction-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function DeleteTransactionButton({
  id,
  description,
}: {
  id: string;
  description: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm(`Xóa giao dịch "${description}"?`)) return;

    startTransition(async () => {
      const res = await deleteTransaction(id);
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
      disabled={isPending}
      onClick={handleDelete}
      aria-label={`Xóa giao dịch ${description}`}
      className="text-muted-foreground hover:text-destructive"
    >
      <Trash2 className="size-4" />
    </Button>
  );
}

export function TransactionTable({
  transactions,
}: {
  transactions: SerializableTransaction[];
}) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
        Không có giao dịch nào phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Ngày</TableHead>
          <TableHead>Mô tả</TableHead>
          <TableHead>Danh mục</TableHead>
          <TableHead className="text-right">Số tiền</TableHead>
          <TableHead className="text-right">Thao tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((tx) => (
          <TableRow key={tx.id}>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatDateVN(tx.date)}
            </TableCell>
            <TableCell className="font-medium">{tx.description}</TableCell>
            <TableCell>
              <Badge variant="secondary">{CATEGORY_LABELS[tx.category]}</Badge>
            </TableCell>
            <TableCell
              className={`text-right font-semibold whitespace-nowrap ${
                tx.type === "INCOME"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {tx.type === "INCOME" ? "+" : "-"}
              {formatVND(tx.amount)}
            </TableCell>
            <TableCell className="text-right whitespace-nowrap">
              <div className="inline-flex items-center gap-1">
                <TransactionFormDialog transaction={tx} />
                <DeleteTransactionButton id={tx.id} description={tx.description} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}