"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/finance";
import { CATEGORIES } from "@/lib/validations";
import type { TransactionFilterParams } from "@/lib/filters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TransactionFilters({
  initialFilters,
}: {
  initialFilters: TransactionFilterParams;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchText, setSearchText] = useState(initialFilters.q);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "ALL" || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam("q", searchText.trim());
  }

  function handleReset() {
    setSearchText("");
    router.replace(pathname, { scroll: false });
  }

  const hasActiveFilter =
    initialFilters.period !== "all" ||
    initialFilters.category !== "ALL" ||
    initialFilters.type !== "ALL" ||
    initialFilters.q.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={initialFilters.period}
        onValueChange={(v) => updateParam("period", v)}
      >
        <SelectTrigger className="w-[150px]" aria-label="Lọc theo thời gian">
          <SelectValue placeholder="Thời gian" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tất cả thời gian</SelectItem>
          <SelectItem value="this-month">Tháng này</SelectItem>
          <SelectItem value="last-month">Tháng trước</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={initialFilters.type}
        onValueChange={(v) => updateParam("type", v)}
      >
        <SelectTrigger className="w-[130px]" aria-label="Lọc theo loại">
          <SelectValue placeholder="Loại" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Thu & Chi</SelectItem>
          <SelectItem value="INCOME">Thu nhập</SelectItem>
          <SelectItem value="EXPENSE">Chi tiêu</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={initialFilters.category}
        onValueChange={(v) => updateParam("category", v)}
      >
        <SelectTrigger className="w-[160px]" aria-label="Lọc theo danh mục">
          <SelectValue placeholder="Danh mục" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tất cả danh mục</SelectItem>
          {CATEGORIES.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <form onSubmit={handleSearchSubmit} className="flex flex-1 min-w-[200px] gap-2">
        <Input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Tìm theo mô tả..."
          aria-label="Tìm kiếm mô tả giao dịch"
        />
        <Button type="submit" variant="secondary" size="icon" aria-label="Tìm kiếm">
          <Search className="size-4" />
        </Button>
      </form>

      {hasActiveFilter && (
        <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
          <X className="mr-1 size-4" />
          Xóa lọc
        </Button>
      )}
    </div>
  );
}