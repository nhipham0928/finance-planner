"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CsvActions() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const qs = searchParams.toString();
      const url = qs
        ? `/api/transactions/csv?${qs}`
        : "/api/transactions/csv";

      const res = await fetch(url);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Không thể xuất CSV.");
        return;
      }

      const blob = await res.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `finance-planner-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(downloadUrl);

      toast.success("Đã xuất danh sách giao dịch ra file CSV.");
    } catch {
      toast.error("Có lỗi khi tải file CSV.");
    } finally {
      setExporting(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/transactions/csv", {
        method: "POST",
        body: formData,
      });

      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detailMsg = Array.isArray(payload.details)
          ? payload.details[0]
          : undefined;
        toast.error(payload.error ?? "Nhập CSV thất bại.", {
          description: detailMsg,
        });
        return;
      }

      toast.success(payload.message ?? "Đã nhập CSV thành công.");
      router.refresh();
    } catch {
      toast.error("Không thể gửi file CSV lên máy chủ.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Chọn file CSV giao dịch để nhập"
      />

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={exporting}
        onClick={handleExport}
      >
        <Download className="mr-1.5 size-4" />
        {exporting ? "Đang xuất..." : "Xuất CSV"}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={importing}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="mr-1.5 size-4" />
        {importing ? "Đang nhập..." : "Nhập CSV"}
      </Button>
    </div>
  );
}