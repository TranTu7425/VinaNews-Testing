import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ReadingHistoryList from "@/components/ReadingHistoryList";
import { History, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function ReadingHistoryPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    redirect("/login");
  }

  const readingHistory = await prisma.readingHistory.findMany({
    where: { userId },
    include: { 
      article: {
        include: {
          category: true
        }
      } 
    },
    orderBy: { readAt: 'desc' },
    take: 50 // Limit to last 50 articles
  });

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-red-600">Trang chủ</Link>
            <ChevronRight size={14} />
            <Link href="/profile" className="hover:text-red-600">Tài khoản</Link>
            <ChevronRight size={14} />
            <span className="text-gray-900 font-medium">Lịch sử đọc</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
              <History size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-gray-900 uppercase">
                LỊCH SỬ ĐỌC
              </h1>
              <p className="text-gray-500 text-sm font-medium">
                Xem lại các bài viết bạn đã đọc gần đây
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-5xl">
        <ReadingHistoryList initialHistory={readingHistory} />
      </div>
    </div>
  );
}
