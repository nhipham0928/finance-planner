import { prisma } from "@/lib/prisma";

export async function requireUser() {
  // TODO(fp3): Thay bằng auth.api.getSession({ headers: await headers() }) của Better Auth
  const demoUser = await prisma.user.findUnique({
    where: { email: "demo@financeplanner.local" },
  });

  if (!demoUser) {
    throw new Error("Không tìm thấy người dùng demo. Hãy chạy npx prisma db seed.");
  }

  return demoUser;
}