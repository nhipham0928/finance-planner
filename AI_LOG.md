# AI_LOG - Nhật ký sử dụng AI

> Mức AI của bài này: Mức 3 (AI cộng tác).
> Khai báo trung thực không bị trừ điểm. Không khai báo vi phạm liêm chính học thuật.

| Ngày | Công cụ | Việc nhờ AI | Prompt (tóm tắt) | Kết quả dùng thế nào | Mình đã kiểm chứng / sửa gì | Commit/PR |
|---|---|---|---|---|---|---|
| 2026-11-20 | Gemini | Phân tích đề bài và lên lộ trình khởi tạo dự án theo stack PHY10615 | Phân tích phần A. Finance Planner và hướng dẫn làm từng bước từ đầu | Dùng lộ trình 8 bước và các lệnh khởi tạo Next.js 16.4, shadcn/ui, `.env.example` | Tự chạy cài đặt local, kiểm tra phiên bản trong `package.json`, chạy `lint` và `typecheck` | init |


## Cách sử dụng AI trong dự án
* Dùng AI hỗ trợ lập kế hoạch từng mốc (`fp1` → `fp3` → `v1.0`), sinh khung mã nguồn cho Prisma schema, Server Actions, Route Handlers, bộ test Vitest/RTL và workflow GitHub Actions.
* Mọi thay đổi đều được kiểm chứng lại trên máy local bằng `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` và kiểm tra trực tiếp trên trình duyệt + Neon DB.

## Các lỗi AI gặp phải và cách phát hiện, khắc phục

1. **Icon `Github` không còn tồn tại trong `lucide-react` bản mới**
   * **Phát hiện:** Chạy `npm run typecheck` báo `Module '"lucide-react"' has no exported member 'Github'`.
   * **Khắc phục:** Gỡ import từ `lucide-react` và thay bằng thẻ `<svg>` inline có `aria-hidden="true"` trong `src/components/auth-form.tsx`.

2. **Xung đột peer dependency giữa `@types/node@20` và `vitest@5`**
   * **Phát hiện:** `npm install -D vitest` báo lỗi `ERESOLVE` yêu cầu `@types/node` nhánh 22 hoặc 24.
   * **Khắc phục:** Không dùng `--force` (tránh làm hỏng `npm ci` trên CI), nâng trực tiếp bằng `npm install -D @types/node@^24 vitest`.

3. **Route Handler `GET` bị lỗi `HANGING_PROMISE_REJECTION` khi `next build` bật Cache Components**
   * **Phát hiện:** Chạy `npm run build` (Next.js 16.4) thấy log lỗi ở `/api/transactions` do khối `try / catch` nuốt mất tín hiệu `headers()` của Next.js lúc prerender.
   * **Khắc phục:** Kiểm tra và ném lại các lỗi nội bộ chứa thuộc tính `"digest"` trong khối `catch` của `src/app/api/transactions/route.ts` và `src/app/api/transactions/csv/route.ts`.

4. **GitHub Actions CI thất bại ở bước `npm ci` (`postinstall`)**
   * **Phát hiện:** Tab Actions báo lỗi `PrismaConfigEnvError: Cannot resolve environment variable: DATABASE_URL` khi `prisma generate` chạy trong hook `postinstall` vì `env` chỉ khai báo ở bước `Build Next.js`.
   * **Khắc phục:** Chuyển khối `env:` lên cấp job `verify` trong `.github/workflows/ci.yml` để tất cả các bước đều truy cập được biến môi trường giả lập.

5. **Sai thư mục Route Handler gây lỗi 404 khi xuất CSV**
   * **Phát hiện:** Bấm nút Xuất CSV báo lỗi, kiểm tra log dev server thấy `GET /api/transactions/csv 404` do thư mục `transactions` bị đặt nhầm bên trong `src/app/api/auth/`.
   * **Khắc phục:** Di chuyển thư mục về đúng đường dẫn `src/app/api/transactions/` và kiểm chứng lại cả `/api/transactions` (401 khi ẩn danh) lẫn xuất/nhập CSV.
