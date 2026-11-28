import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthForm } from "@/components/auth-form";
import { ExpensePieChart } from "@/components/expense-pie-chart";
import {
  TransactionFormDialog,
  type SerializableTransaction,
} from "@/components/transaction-form-dialog";
import { TransactionTable } from "@/components/transaction-table";
import { WishlistSection } from "@/components/wishlist-section";

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockCreateTransaction = vi.fn();
const mockUpdateTransaction = vi.fn();
const mockDeleteTransaction = vi.fn();

vi.mock("@/app/actions/transactions", () => ({
  createTransaction: (...args: unknown[]) => mockCreateTransaction(...args),
  updateTransaction: (...args: unknown[]) => mockUpdateTransaction(...args),
  deleteTransaction: (...args: unknown[]) => mockDeleteTransaction(...args),
}));

const mockCreateWishlistItem = vi.fn();
const mockUpdateWishlistItem = vi.fn();
const mockDeleteWishlistItem = vi.fn();

vi.mock("@/app/actions/wishlist", () => ({
  createWishlistItem: (...args: unknown[]) => mockCreateWishlistItem(...args),
  updateWishlistItem: (...args: unknown[]) => mockUpdateWishlistItem(...args),
  deleteWishlistItem: (...args: unknown[]) => mockDeleteWishlistItem(...args),
}));

const mockSignInEmail = vi.fn();
const mockSignUpEmail = vi.fn();
const mockSignInSocial = vi.fn();

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: (...args: unknown[]) => mockSignInEmail(...args),
      social: (...args: unknown[]) => mockSignInSocial(...args),
    },
    signUp: {
      email: (...args: unknown[]) => mockSignUpEmail(...args),
    },
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("TransactionTable", () => {
  const sampleTransactions: SerializableTransaction[] = [
    {
      id: "tx-1",
      amount: 55000,
      description: "Cơm trưa văn phòng",
      type: "EXPENSE",
      category: "FOOD",
      date: "2026-11-28",
    },
    {
      id: "tx-2",
      amount: 12000000,
      description: "Lương tháng 11",
      type: "INCOME",
      category: "SALARY",
      date: "2026-11-01",
    },
  ];

  it("hiển thị trạng thái rỗng khi không có giao dịch", () => {
    render(<TransactionTable transactions={[]} />);
    expect(
      screen.getByText(/Không có giao dịch nào phù hợp/i)
    ).toBeInTheDocument();
  });

  it("hiển thị danh sách giao dịch và gọi deleteTransaction khi xác nhận xóa", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    mockDeleteTransaction.mockResolvedValue({ ok: true, message: "Đã xóa." });

    render(<TransactionTable transactions={sampleTransactions} />);

    expect(screen.getByText("Cơm trưa văn phòng")).toBeInTheDocument();
    expect(screen.getByText("Ăn uống")).toBeInTheDocument();
    expect(screen.getByText("Lương tháng 11")).toBeInTheDocument();

    const deleteBtn = screen.getByRole("button", {
      name: /Xóa giao dịch Cơm trưa văn phòng/i,
    });
    await user.click(deleteBtn);

    expect(mockDeleteTransaction).toHaveBeenCalledWith("tx-1");
  });
});

describe("TransactionFormDialog", () => {
  it("mở hộp thoại và hiển thị thông báo lỗi từng ô khi server trả fieldErrors", async () => {
    const user = userEvent.setup();
    mockCreateTransaction.mockResolvedValue({
      ok: false,
      message: "Vui lòng kiểm tra lại thông tin giao dịch.",
      fieldErrors: {
        amount: ["Số tiền phải lớn hơn 0"],
        description: ["Mô tả không được để trống"],
      },
    });

    render(<TransactionFormDialog />);

    await user.click(screen.getByRole("button", { name: /Thêm giao dịch/i }));
    await user.click(screen.getByRole("button", { name: /Tạo giao dịch/i }));

    expect(
      await screen.findByText("Số tiền phải lớn hơn 0")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Mô tả không được để trống")
    ).toBeInTheDocument();
  });
});

describe("WishlistSection", () => {
  it("hiển thị phần trăm tiến độ giới hạn 0–100% và gọi xóa khi xác nhận", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    mockDeleteWishlistItem.mockResolvedValue({ ok: true, message: "Đã xóa." });

    render(
      <WishlistSection
        balance={6000000}
        items={[
          { id: "w-1", name: "Tai nghe chống ồn", cost: 4000000, priority: "HIGH" },
          { id: "w-2", name: "Màn hình 4K", cost: 12000000, priority: "MEDIUM" },
        ]}
      />
    );

    expect(screen.getByText("Tai nghe chống ồn")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();

    const deleteBtn = screen.getByRole("button", {
      name: /Xóa mục tiêu Tai nghe chống ồn/i,
    });
    await user.click(deleteBtn);

    expect(mockDeleteWishlistItem).toHaveBeenCalledWith("w-1");
  });

  it("hiển thị trạng thái rỗng khi chưa có mục tiêu", () => {
    render(<WishlistSection balance={1000000} items={[]} />);
    expect(screen.getByText(/Chưa có mục tiêu nào/i)).toBeInTheDocument();
  });
});

describe("ExpensePieChart", () => {
  it("cung cấp bảng số liệu thay thế (screen reader) đúng tỉ lệ theo danh mục", () => {
    render(
      <ExpensePieChart
        monthLabel="tháng 11/2026"
        data={[
          { category: "FOOD", label: "Ăn uống", amount: 3000000, percentage: 75 },
          { category: "BILLS", label: "Hóa đơn", amount: 1000000, percentage: 25 },
        ]}
      />
    );

    const table = screen.getByRole("table", {
      name: /Bảng tỉ lệ chi tiêu theo danh mục trong tháng 11\/2026/i,
    });
    expect(table).toBeInTheDocument();
    expect(within(table).getByText("Ăn uống")).toBeInTheDocument();
    expect(within(table).getByText("75%")).toBeInTheDocument();
    expect(within(table).getByText("Hóa đơn")).toBeInTheDocument();
    expect(within(table).getByText("25%")).toBeInTheDocument();
  });
});

describe("AuthForm", () => {
  it("hiển thị cảnh báo lỗi khi đăng nhập thất bại", async () => {
    const user = userEvent.setup();
    mockSignInEmail.mockResolvedValue({
      error: { message: "Email hoặc mật khẩu không đúng." },
    });

    render(<AuthForm mode="login" />);

    await user.type(screen.getByLabelText(/Email/i), "wrong@example.com");
    await user.type(screen.getByLabelText(/Mật khẩu/i), "123456");
    await user.click(screen.getByRole("button", { name: /^Đăng nhập$/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Email hoặc mật khẩu không đúng.");
  });
});