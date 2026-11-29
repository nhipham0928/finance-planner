# Finance Planner

Ứng dụng web quản lý thu chi cá nhân, theo dõi biểu đồ chi tiêu và mục tiêu tiết kiệm (Wishlist) — đồ án môn học **PHY10615**.

* **Link Production (Vercel):** `https://<domain-vercel-cua-ban>`
* **Tài khoản Demo:**
  * Email: `demo@financeplanner.com`
  * Mật khẩu: `Demo123456!`

## Công nghệ sử dụng

* **Framework:** Next.js 16.4 (App Router, Cache Components, Turbopack), TypeScript
* **Giao diện:** Tailwind CSS v4, shadcn/ui, Recharts, Sonner, next-themes (Dark/Light mode)
* **Cơ sở dữ liệu:** Neon PostgreSQL, Prisma ORM 7 (`@prisma/adapter-pg`)
* **Xác thực & Kiểm tra dữ liệu:** Better Auth 1.7 (Email/Password & GitHub OAuth), Zod 4
* **Kiểm thử & CI/CD:** Vitest 5, React Testing Library, GitHub Actions, Vercel

## Tính năng chính

1. **Xác thực & Phân quyền theo người dùng:** Đăng ký/đăng nhập Email + Mật khẩu hoặc GitHub; mọi Server Action và Route Handler đều kiểm tra session qua `requireUser()` và lọc dữ liệu theo `userId`.
2. **Quản lý giao dịch (CRUD):** Thêm, sửa, xóa giao dịch VND (số nguyên dương) bằng Server Actions + Zod 4, thông báo lỗi chi tiết theo từng ô và toast Sonner.
3. **Lọc & tìm kiếm qua URL:** Lọc theo thời gian (Tháng này / Tháng trước / Tất cả), loại (Thu/Chi), danh mục và từ khóa mô tả — xử lý phía server qua `searchParams` và giữ nguyên khi tải lại trang.
4. **Wishlist mục tiêu & Thông báo mốc tiết kiệm:** CRUD danh sách mục tiêu, thanh tiến độ 0–100% theo số dư thực, tự động thông báo không lặp lại khi đạt mốc 50% / 75% / 100%.
5. **Biểu đồ & Khả năng truy cập (Accessibility):** Biểu đồ tròn chi tiêu tháng hiện tại kèm bảng số liệu thay thế cho trình đọc màn hình (`sr-only`).
6. **Tính năng mở rộng:**
   * **So sánh thu chi 6 tháng gần nhất:** Biểu đồ cột so sánh Thu/Chi và huy hiệu phần trăm tăng/giảm chi tiêu so với tháng trước.
   * **Nhập / Xuất CSV qua Route Handler (`/api/transactions/csv`):** Xuất file CSV chuẩn UTF-8 BOM (hỗ trợ tiếng Việt trên Excel) và nhập hàng loạt có kiểm tra từng dòng bằng Zod 4.

## Chạy dự án ở máy local

1. Cài đặt phụ thuộc:
   ```bash
   npm install