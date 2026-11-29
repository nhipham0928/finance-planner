# Finance Planner

Ứng dụng web quản lý thu chi cá nhân, theo dõi biểu đồ chi tiêu và mục tiêu tiết kiệm (Wishlist) — đồ án cá nhân môn học **PHY10615**.

* **Sinh viên thực hiện:** Phạm Thị Yến Nhi
* **Link Production (Vercel):** [https://finance-planner-ashy.vercel.app](https://finance-planner-ashy.vercel.app)
* **Nhật ký sử dụng AI:** [AI_LOG.md](./AI_LOG.md)
* **Tài khoản Demo:**
  * **Email:** `demo@financeplanner.com`
  * **Mật khẩu:** `Demo123456!`

## Công nghệ sử dụng

* **Framework:** Next.js 16.4 (App Router, Cache Components, Turbopack), TypeScript
* **Giao diện:** Tailwind CSS v4, shadcn/ui, Recharts, Sonner, next-themes (Dark/Light mode)
* **Cơ sở dữ liệu:** Neon PostgreSQL, Prisma ORM 7 (`@prisma/adapter-pg`)
* **Xác thực & Kiểm tra dữ liệu:** Better Auth 1.7 (Email/Password & GitHub OAuth), Zod 4
* **Kiểm thử & CI/CD:** Vitest 5, React Testing Library, GitHub Actions, Vercel

## Tính năng chính

1. **Xác thực & Phân quyền theo người dùng:** Đăng ký/đăng nhập bằng Email + Mật khẩu hoặc GitHub OAuth; mọi Server Action và Route Handler đều kiểm tra phiên qua `requireUser()` (trả `401` khi chưa đăng nhập) và lọc chặt dữ liệu theo `userId`.
2. **Quản lý giao dịch (CRUD):** Thêm, sửa, xóa giao dịch VND (số nguyên dương) bằng Server Actions kết hợp kiểm tra dữ liệu Zod 4, báo lỗi chi tiết theo từng ô và thông báo toast Sonner.
3. **Lọc & tìm kiếm qua URL:** Lọc theo thời gian (Tháng này / Tháng trước / Tất cả), loại (Thu/Chi), danh mục và từ khóa mô tả — xử lý phía server qua `searchParams` và giữ nguyên trạng thái khi tải lại trang.
4. **Wishlist mục tiêu & Thông báo mốc tiết kiệm:** CRUD danh sách mục tiêu tiết kiệm, thanh tiến độ `0–100%` tính theo số dư thực tế, tự động phát thông báo không lặp lại khi chạm mốc `50%`, `75%`, `100%`.
5. **Biểu đồ & Khả năng truy cập (Accessibility):** Biểu đồ tròn chi tiêu tháng hiện tại kèm bảng số liệu thay thế cho trình đọc màn hình (`sr-only`).
6. **Giao diện Sáng/Tối & Thanh điều hướng responsive:**
   * Chuyển đổi Dark/Light mode đi kèm hiệu ứng nền Canvas (bầu trời sao & sao băng ở chế độ Tối; tuyết rơi ở chế độ Sáng, tôn trọng `prefers-reduced-motion`).
   * Thanh Navbar dính cố định chuẩn `1280px`; khi màn hình nhỏ hơn `1280px`, các mục điều hướng tự động gom gọn cùng nút **Đăng xuất** vào menu tài khoản.
7. **Tính năng mở rộng:**
   * **So sánh thu chi 6 tháng gần nhất:** Biểu đồ cột so sánh Thu/Chi và huy hiệu phần trăm tăng/giảm chi tiêu so với tháng trước.
   * **Nhập / Xuất CSV qua Route Handler (`/api/transactions/csv`):** Xuất file CSV chuẩn UTF-8 BOM (hỗ trợ tiếng Việt trên Excel) và nhập hàng loạt có kiểm tra định dạng từng dòng bằng Zod 4.

## Chạy dự án ở máy local

1. Cài đặt phụ thuộc:
   ```bash
   npm install
   ```

2. Tạo file `.env` ở thư mục gốc với các biến môi trường:
   ```env
   DATABASE_URL="postgresql://<user>:<password>@<host>/<db>?sslmode=verify-full"
   BETTER_AUTH_SECRET="chuoi-ngau-nhien-toi-thieu-32-ky-tu"
   BETTER_AUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   GITHUB_CLIENT_ID="<github-oauth-client-id>"
   GITHUB_CLIENT_SECRET="<github-oauth-client-secret>"
   ```

3. Khởi tạo cơ sở dữ liệu và dữ liệu mẫu (tài khoản demo, 32 giao dịch và 4 mục tiêu wishlist):
   ```bash
   npx prisma migrate dev
   npx prisma generate
   npx prisma db seed
   ```

4. Khởi chạy môi trường phát triển tại `http://localhost:3000`:
   ```bash
   npm run dev
   ```

## Kiểm thử & Kiểm tra chất lượng

Dự án cấu hình GitHub Actions CI (`.github/workflows/ci.yml`) tự động chạy đầy đủ 4 bước trên mỗi lần push:

```bash
npm run lint       # Kiểm tra ESLint
npm run typecheck  # Kiểm tra kiểu TypeScript (tsc --noEmit)
npm test           # Chạy Unit tests & Component tests (Vitest + React Testing Library)
npm run build      # Kiểm tra production build (Next.js 16.4)
```

## Hình ảnh giao diện


### Dashboard (Chế độ Tối)
![Dashboard Dark Mode](./public/screenshots/dashboard-dark.png)

### Dashboard (Chế độ Sáng)
![Dashboard Light Mode](./public/screenshots/dashboard-light.png)

### Quản lý giao dịch, Biểu đồ chi tiêu & Wishlist
![Transactions and Wishlist](./public/screenshots/transactions-wishlist.png)