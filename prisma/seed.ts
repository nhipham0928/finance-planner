import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  Category,
  Priority,
  PrismaClient,
  TransactionType,
} from "../src/generated/prisma/client";
import { auth } from "../src/lib/auth";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

function daysAgo(days: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d;
}

async function main() {
  const DEMO_EMAIL = "demo@financeplanner.com";
  const DEMO_PASSWORD = "Demo123456!";

  // Xóa user cũ demo@financeplanner.local nếu còn từ fp1
  await prisma.user.deleteMany({
    where: { email: "demo@financeplanner.local" },
  });

  let demoUser = await prisma.user.findUnique({
    where: { email: DEMO_EMAIL },
    include: { accounts: true },
  });

  if (!demoUser || demoUser.accounts.length === 0) {
    if (demoUser) {
      await prisma.user.delete({ where: { id: demoUser.id } });
    }
    await auth.api.signUpEmail({
      body: {
        name: "Demo User",
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      },
    });
    demoUser = await prisma.user.findUniqueOrThrow({
      where: { email: DEMO_EMAIL },
      include: { accounts: true },
    });
  }

  // Xóa dữ liệu cũ của user demo để chạy seed nhiều lần không bị trùng
  await prisma.transaction.deleteMany({ where: { userId: demoUser.id } });
  await prisma.wishlistItem.deleteMany({ where: { userId: demoUser.id } });

  const transactions: {
    amount: number;
    type: TransactionType;
    description: string;
    category: Category;
    date: Date;
  }[] = [
    // Tháng hiện tại (18 giao dịch)
    { amount: 18000000, type: "INCOME", description: "Lương tháng này", category: "SALARY", date: daysAgo(2) },
    { amount: 2500000, type: "INCOME", description: "Thưởng dự án nhỏ", category: "INVESTMENT", date: daysAgo(5) },
    { amount: 4200000, type: "EXPENSE", description: "Tiền thuê phòng", category: "BILLS", date: daysAgo(1) },
    { amount: 650000, type: "EXPENSE", description: "Tiền điện nước internet", category: "BILLS", date: daysAgo(2) },
    { amount: 55000, type: "EXPENSE", description: "Cơm trưa văn phòng", category: "FOOD", date: daysAgo(1) },
    { amount: 45000, type: "EXPENSE", description: "Trà ô long chiều", category: "FOOD", date: daysAgo(1) },
    { amount: 180000, type: "EXPENSE", description: "Đi siêu thị mua đồ ăn", category: "FOOD", date: daysAgo(3) },
    { amount: 320000, type: "EXPENSE", description: "Ăn tối cùng nhóm bạn", category: "FOOD", date: daysAgo(4) },
    { amount: 90000, type: "EXPENSE", description: "Đổ xăng xe máy", category: "TRANSPORT", date: daysAgo(3) },
    { amount: 120000, type: "EXPENSE", description: "Đặt xe đi công việc", category: "TRANSPORT", date: daysAgo(6) },
    { amount: 190000, type: "EXPENSE", description: "Xem phim cuối tuần", category: "ENTERTAINMENT", date: daysAgo(5) },
    { amount: 150000, type: "EXPENSE", description: "Thuê sân cầu lông", category: "ENTERTAINMENT", date: daysAgo(6) },
    { amount: 450000, type: "EXPENSE", description: "Mua áo khoác mới", category: "SHOPPING", date: daysAgo(7) },
    { amount: 280000, type: "EXPENSE", description: "Mua sách kỹ thuật", category: "SHOPPING", date: daysAgo(8) },
    { amount: 65000, type: "EXPENSE", description: "Bún bò sáng", category: "FOOD", date: daysAgo(9) },
    { amount: 85000, type: "EXPENSE", description: "Gửi xe tháng", category: "TRANSPORT", date: daysAgo(10) },
    { amount: 120000, type: "EXPENSE", description: "Mua văn phòng phẩm", category: "OTHER", date: daysAgo(11) },
    { amount: 210000, type: "EXPENSE", description: "Cà phê học bài", category: "FOOD", date: daysAgo(12) },

    // Tháng trước (14 giao dịch)
    { amount: 17500000, type: "INCOME", description: "Lương tháng trước", category: "SALARY", date: daysAgo(32) },
    { amount: 1200000, type: "INCOME", description: "Lãi tiết kiệm", category: "INVESTMENT", date: daysAgo(35) },
    { amount: 4200000, type: "EXPENSE", description: "Tiền thuê phòng tháng trước", category: "BILLS", date: daysAgo(31) },
    { amount: 610000, type: "EXPENSE", description: "Hóa đơn điện nước tháng trước", category: "BILLS", date: daysAgo(33) },
    { amount: 250000, type: "EXPENSE", description: "Siêu thị đồ khô", category: "FOOD", date: daysAgo(34) },
    { amount: 340000, type: "EXPENSE", description: "Lẩu cuối tuần", category: "FOOD", date: daysAgo(36) },
    { amount: 95000, type: "EXPENSE", description: "Đổ xăng", category: "TRANSPORT", date: daysAgo(37) },
    { amount: 220000, type: "EXPENSE", description: "Thay nhớt bảo dưỡng xe", category: "TRANSPORT", date: daysAgo(38) },
    { amount: 180000, type: "EXPENSE", description: "Vé xem phim & bắp nước", category: "ENTERTAINMENT", date: daysAgo(40) },
    { amount: 520000, type: "EXPENSE", description: "Mua tai nghe chống ồn", category: "SHOPPING", date: daysAgo(41) },
    { amount: 160000, type: "EXPENSE", description: "Sân cầu lông nhóm", category: "ENTERTAINMENT", date: daysAgo(42) },
    { amount: 75000, type: "EXPENSE", description: "Bánh mì & cà phê", category: "FOOD", date: daysAgo(43) },
    { amount: 310000, type: "EXPENSE", description: "Mua đồ gia dụng nhỏ", category: "SHOPPING", date: daysAgo(44) },
    { amount: 140000, type: "EXPENSE", description: "Chi phí phát sinh khác", category: "OTHER", date: daysAgo(45) },
  ];

  await prisma.transaction.createMany({
    data: transactions.map((t) => ({ ...t, userId: demoUser.id })),
  });

  await prisma.wishlistItem.createMany({
    data: [
      { userId: demoUser.id, name: "Bàn phím cơ không dây", cost: 2500000, priority: Priority.MEDIUM },
      { userId: demoUser.id, name: "Màn hình 27 inch 4K", cost: 9000000, priority: Priority.HIGH },
      { userId: demoUser.id, name: "Chuyến du lịch Đà Lạt", cost: 5000000, priority: Priority.LOW },
      { userId: demoUser.id, name: "Laptop nâng cấp làm việc", cost: 35000000, priority: Priority.HIGH },
    ],
  });

  console.log(`Seeded ${transactions.length} transactions and 4 wishlist items for ${demoUser.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });