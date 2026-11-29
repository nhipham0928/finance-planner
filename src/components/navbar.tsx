"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  PieChart,
  Target,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "#tong-quan", label: "Tổng quan", icon: LayoutDashboard },
  { href: "#so-sanh", label: "So sánh 6 tháng", icon: BarChart3 },
  { href: "#giao-dich", label: "Giao dịch", icon: ArrowLeftRight },
  { href: "#chi-tieu", label: "Chi tiêu", icon: PieChart },
  { href: "#wishlist", label: "Wishlist", icon: Target },
] as const;

interface NavbarProps {
  name: string;
  email: string;
}

export function Navbar({ name, email }: NavbarProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U";

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      toast.success("Đã đăng xuất.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Không thể đăng xuất. Vui lòng thử lại.");
    } finally {
      setSigningOut(false);
      setOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Trái: Logo & Tên ứng dụng */}
        <a
          href="#tong-quan"
          className="flex items-center gap-2.5 font-bold tracking-tight transition-opacity hover:opacity-85"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Wallet className="size-4" aria-hidden="true" />
          </span>
          <span className="text-lg">Finance Planner</span>
        </a>

        {/* Giữa: Các mục điều hướng (chỉ hiện khi màn hình >= 1280px) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1 xl:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Phải: Đổi giao diện + Dropdown tài khoản */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          <div ref={menuRef} className="relative">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-haspopup="menu"
              className="h-9 gap-2 rounded-full pl-1.5 pr-3"
            >
              <span
                className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary"
                aria-hidden="true"
              >
                {initials}
              </span>
              <span className="max-w-[120px] truncate text-sm font-medium">
                {name}
              </span>
              <ChevronDown
                className={`size-4 text-muted-foreground transition-transform ${
                  open ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </Button>

            {open && (
              <div
                role="menu"
                aria-label="Menu người dùng"
                className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg backdrop-blur-md"
              >
                {/* Thông tin người dùng */}
                <div className="px-2.5 py-2">
                  <p className="truncate text-sm font-semibold">{name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {email}
                  </p>
                </div>

                {/* Các mục điều hướng gom vào đây khi màn hình < 1280px */}
                <div className="my-1 border-t pt-1 xl:hidden">
                  <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Điều hướng
                  </p>
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                      >
                        <Icon
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </a>
                    );
                  })}
                </div>

                {/* Nút đăng xuất luôn nằm trong menu */}
                <div className="mt-1 border-t pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    <span>{signingOut ? "Đang đăng xuất..." : "Đăng xuất"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}