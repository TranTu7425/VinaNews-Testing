import { prisma } from "@/lib/prisma"
import { AdminCommentsClient } from "./AdminCommentsClient"

export const dynamic = "force-dynamic"

export default async function AdminCommentsPage() {
  // 1. Fetch comments with reports
  const comments = await prisma.comment.findMany({
    where: {
      reports: {
        not: null,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
      article: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // 2. Parse and filter comments that actually have reports
  const reportedComments = comments.filter((c) => {
    if (!c.reports) return false;
    try {
      const list = JSON.parse(c.reports);
      return Array.isArray(list) && list.length > 0;
    } catch {
      return false;
    }
  });

  // 3. Resolve user details for all reporters
  const reporterIds = new Set<string>();
  reportedComments.forEach((c) => {
    try {
      const list = JSON.parse(c.reports || "[]");
      list.forEach((r: any) => {
        if (r.userId) reporterIds.add(r.userId);
      });
    } catch {}
  });

  const users = await prisma.user.findMany({
    where: {
      id: {
        in: Array.from(reporterIds),
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  // 4. Augment reported comments with full reporter user objects
  const formattedComments = reportedComments.map((c) => {
    let parsedReports = [];
    try {
      parsedReports = JSON.parse(c.reports || "[]").map((r: any) => ({
        ...r,
        user: userMap.get(r.userId) || { name: "Người dùng ẩn danh", email: "" },
      }));
    } catch {}

    return {
      ...c,
      reportsList: parsedReports,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-gray-900">Quản lý bình luận bị báo cáo</h1>
        <p className="text-gray-500 mt-1 font-medium">
          Xem xét, bỏ qua báo cáo hoặc xóa các bình luận vi phạm tiêu chuẩn cộng đồng.
        </p>
      </div>
      <AdminCommentsClient initialComments={formattedComments} />
    </div>
  );
}
