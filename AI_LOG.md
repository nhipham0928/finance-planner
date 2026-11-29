# AI_LOG - Nhật ký sử dụng AI

> Mức AI của bài này: Mức 3 (AI cộng tác).
> Khai báo trung thực không bị trừ điểm. Không khai báo vi phạm liêm chính học thuật.


# Nhật ký sử dụng AI (AI_LOG) — Đồ án cá nhân A: Finance Planner (PHY10615)

* **Sinh viên thực hiện:** Phạm Thị Yến Nhi
* **Mức độ sử dụng AI:** Mức 3 — Cộng tác với AI (Collaborative AI)
* **Công cụ sử dụng chính:** Gemini
* **Cam kết liêm chính học thuật:** Tôi cam kết khai báo trung thực toàn bộ quá trình sử dụng công cụ AI trong đồ án này và không vi phạm liêm chính học thuật. Mọi đoạn mã do AI gợi ý đều được tôi đọc hiểu, tự tích hợp, kiểm chứng trực tiếp trên máy local/production và chịu trách nhiệm hoàn toàn về sản phẩm cuối cùng.

---

## Bảng nhật ký cộng tác với AI

| Ngày | Công cụ | Việc nhờ AI | Prompt (tóm tắt) | Kết quả / Cách áp dụng | Phần tự kiểm chứng & sửa đổi | Commit / PR |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-11-22 | Gemini | Phân tích đề bài và lên lộ trình khởi tạo dự án theo stack PHY10615 | Phân tích phần A. Finance Planner và hướng dẫn làm từng bước từ đầu | Dùng lộ trình 8 bước và các lệnh khởi tạo Next.js 16.4, shadcn/ui, `.env.example` | Tự chạy cài đặt local, kiểm tra phiên bản trong `package.json`, chạy `lint` và `typecheck` | init |
| 24-28/11/2026 | Gemini | Thiết lập Prisma 7 kết nối Neon PostgreSQL, viết seed dữ liệu mẫu và trang Dashboard chỉ đọc (`fp1`). | Hướng dẫn cấu hình Prisma 7 với `@prisma/adapter-pg`, tạo schema `Transaction`/`WishlistItem`, seed 32 giao dịch mẫu và hiển thị số dư VND trên `page.tsx`. | Tạo `prisma/schema.prisma`, `prisma7.config.ts`, `prisma/seed.ts`, `src/lib/finance.ts` và giao diện Dashboard đầu tiên. | Tự tạo database trên Neon, cấu hình `.env` có `sslmode=verify-full`, chạy `prisma migrate dev` + `prisma db seed` và đối chiếu số dư trên Neon với trình duyệt. | `787e004` (`fp1`) |
| 28/11/2026 | Gemini | Xây dựng CRUD giao dịch với Server Actions + Zod 4, bộ lọc URL phía server và bộ Unit Test đầu tiên (`fp2`). | Tạo Server Actions thêm/sửa/xóa giao dịch validate bằng Zod 4, lọc theo thời gian/danh mục/loại/từ khóa qua `searchParams` và viết 8 unit test Vitest. | Triển khai `src/lib/validations.ts`, `src/lib/filters.ts`, `src/app/actions/transactions.ts`, form dialog, bảng giao dịch và `src/lib/tests/finance.test.ts`. | Tự phát hiện và xử lý xung đột peer dependency giữa `@types/node` và `vitest@5` bằng cách nâng `@types/node@^24` (không dùng `--force` để giữ `npm ci` sạch). Kiểm tra giữ bộ lọc khi bấm F5 và chạy xanh 8 test. | `342424f` (`fp2`) |
| 29/11/2026 | Gemini | Tích hợp Better Auth 1.7 (Email/Mật khẩu + GitHub OAuth) và phân quyền dữ liệu theo `userId`. | Cấu hình Better Auth 1.7 với Prisma adapter, tạo helper `requireUser()`, trang `/login` & `/register`, và chặn `401` cho `/api/transactions`. | Tạo `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/lib/auth-user.ts`, `src/components/auth-form.tsx` và cập nhật lọc `userId` cho toàn bộ truy vấn/actions. | Tự cấu hình GitHub OAuth App (đối chiếu đổi tên trường `Redirect URIs` mới trên GitHub). Chạy `npm run typecheck` phát hiện lỗi `lucide-react` đã gỡ icon `Github` nên tự thay bằng `<svg>` inline. Test ẩn danh kiểm tra mã `401` và tách dữ liệu giữa tài khoản demo với tài khoản mới đăng ký. | `cee2b70` (`fp3`) |
| 29/11/2026 | Gemini | Hoàn thiện CRUD Wishlist, Biểu đồ tròn + bảng screen reader, thông báo mốc 50%/75%/100% và 2 tính năng mở rộng (Biểu đồ 6 tháng & Nhập/Xuất CSV). | Viết CRUD Wishlist, biểu đồ tròn có bảng `sr-only`, hàm thuần kiểm tra mốc tiết kiệm, biểu đồ cột so sánh 6 tháng và Route Handler `/api/transactions/csv`. | Triển khai `src/app/actions/wishlist.ts`, `src/components/expense-pie-chart.tsx`, `src/components/milestone-notifier.tsx`, `src/components/monthly-comparison-chart.tsx`, `src/lib/csv.ts` và `/api/transactions/csv/route.ts`. | Tự sửa lỗi thiếu import `getMonthlyComparison` và truyền sai props dạng chuỗi ở `page.tsx`. Khi bấm **Xuất CSV** bị lỗi, tự soi log dev server thấy `GET /api/transactions/csv 404` và phát hiện thư mục `transactions` bị đặt nhầm trong `src/app/api/auth/`, tự chuyển về `src/app/api/transactions/` rồi kiểm thử lại cả xuất/nhập CSV lỗi định dạng. | `cee2b70` (`fp3`) |
| 29/11/2026 | Gemini | Viết Component Tests (React Testing Library) và thiết lập GitHub Actions CI (`lint`, `typecheck`, `test`, `build`). | Cấu hình Vitest + `jsdom` + RTL, viết component tests cho bảng, form, wishlist, biểu đồ, đăng nhập và tạo `.github/workflows/ci.yml`. | Tạo `src/test/setup.ts`, `src/components/tests/components.test.tsx` và `.github/workflows/ci.yml`. | Tự chạy `npm run build` phát hiện lỗi `HANGING_PROMISE_REJECTION` của Next.js 16.4 (Cache Components) nên bổ sung kiểm tra `"digest" in error` trong 2 Route Handler `GET`. Sau khi push thấy CI báo đỏ ở bước `npm ci` (`PrismaConfigEnvError`), tự đọc log Actions và dời khối `env:` lên cấp job `verify` trong `ci.yml` để CI xanh. | `cee2b70`, `65cda6a` (`fp3`) |
| 29/11/2026 | Gemini | Chuyển đổi hiệu ứng canvas sáng/tối cá nhân sang Next.js, chỉnh bảng màu và thiết kế sticky Navbar chuẩn `1280px`. | Chuyển đoạn code canvas bầu trời sao/tuyết rơi của mình sang component React tương thích `next-themes` (chỉ giữ tuyết rơi ở Light Mode, bỏ cánh hoa), tạo Navbar cố định `1280px` tự gom mục điều hướng và nút Đăng xuất vào dropdown tài khoản khi `< 1280px`. | Tạo `src/components/celestial-background.tsx`, `src/components/navbar.tsx`, cập nhật `src/app/layout.tsx`, `src/app/globals.css` và gắn các anchor cuộn mượt trong `src/app/page.tsx`. | Tự điều chỉnh biến môi trường (Secret/Config) và Redeploy trên Vercel, thêm Redirect URI production cho GitHub OAuth, kiểm thử giao diện Sáng/Tối, kiểm thử responsive trên/dưới `1280px` và chạy lại đủ 4 lệnh `lint`, `typecheck`, `test`, `build`. | *(điền mã commit `v1.0`)* |

---

## Tự đánh giá cuối đồ án

### 1. Phần mình tự làm và làm chủ
* Tự thiết lập toàn bộ hạ tầng vận hành và triển khai: khởi tạo database trên Neon PostgreSQL, đăng ký và cấu hình GitHub OAuth App (cả local và production), thiết lập biến môi trường (`Secret`/`Config`) và deploy trên Vercel, quản lý lịch sử Git và các mốc tag (`fp1`, `fp2`, `fp3`, `v1.0`).
* Tự định hình giao diện và trải nghiệm người dùng: đưa hiệu ứng canvas bầu trời sao (Dark Mode) & tuyết rơi (Light Mode) từ mã nguồn cá nhân vào dự án, đề xuất bố cục sticky Navbar cố định `1280px` và cơ chế gom điều hướng + đăng xuất vào menu tài khoản trên màn hình nhỏ hơn `1280px`.
* Trực tiếp kiểm thử thực tế mọi tính năng trên trình duyệt (cả chế độ ẩn danh, tài khoản demo, đăng ký tài khoản mới, GitHub OAuth, nhập/xuất CSV, responsive) và đối chiếu kết quả bằng bộ công cụ tự động (`eslint`, `tsc --noEmit`, `vitest`, `next build`, GitHub Actions).

### 2. Phần AI hỗ trợ và mức độ hiểu của mình
* AI đóng vai trò cộng tác viên hỗ trợ lập kế hoạch chia mốc, sinh mã khung cho Prisma 7, Better Auth 1.7, Server Actions/Route Handlers, biểu đồ Recharts, bộ test Vitest/React Testing Library và file workflow CI.
* Mình nắm rõ luồng xử lý toàn hệ thống: `page.tsx` (Server Component bọc trong `<Suspense>` cho Cache Components của Next.js 16.4) xác thực phiên bằng `requirePageUser()`, truy vấn dữ liệu lọc chặt theo `userId` và `searchParams`; mọi thao tác ghi đều đi qua Server Actions hoặc Route Handlers kiểm tra `requireUser()` + validate bằng Zod 4 trước khi cập nhật Neon DB và gọi `revalidatePath("/")`. Các logic tính toán (tổng thu/chi, tiến độ wishlist, mốc 50%/75%/100%, phân tích 6 tháng, parser CSV) đều được tách thành hàm thuần trong `src/lib/` để dễ kiểm thử đơn vị.

### 3. Một số lần AI sai / gặp sự cố và cách mình phát hiện, khắc phục
1. **AI dùng icon `Github` đã bị gỡ trong `lucide-react` bản mới:**
   * *Cách phát hiện:* Chạy `npm run typecheck` báo lỗi `Module '"lucide-react"' has no exported member 'Github'`.
   * *Cách khắc phục:* Gỡ import lỗi và thay trực tiếp bằng thẻ `<svg>` inline có `aria-hidden="true"` trong `src/components/auth-form.tsx`.
2. **AI đặt `try / catch` trong `GET` Route Handler nuốt mất tín hiệu nội bộ của Next.js 16.4 (Cache Components):**
   * *Cách phát hiện:* Chạy `npm run build` ở local xuất hiện lỗi `HANGING_PROMISE_REJECTION` tại `/api/transactions` khi gọi `headers()`.
   * *Cách khắc phục:* Bổ sung điều kiện kiểm tra `"digest" in error` để ném lại tín hiệu cho Next.js tự đánh dấu route động tại `src/app/api/transactions/route.ts` và `src/app/api/transactions/csv/route.ts`, sau đó chạy lại `npm run build` thành công.
3. **AI khai báo biến môi trường trong `.github/workflows/ci.yml` chỉ ở bước `Build Next.js` làm hỏng bước `npm ci` (`postinstall`):**
   * *Cách phát hiện:* Sau khi push code, GitHub Actions báo dấu tích đỏ với lỗi `PrismaConfigEnvError: Cannot resolve environment variable: DATABASE_URL` ngay tại hook `postinstall` (`prisma generate`).
   * *Cách khắc phục:* Đưa khối `env:` lên cấp `jobs.verify` để toàn bộ các bước trong CI đều đọc được biến môi trường giả lập an toàn; đẩy lại commit `65cda6a` và xác nhận workflow chuyển sang màu xanh.