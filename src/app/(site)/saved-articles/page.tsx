import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import SavedArticlesList from "@/components/SavedArticlesList";
import { Bookmark, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Toaster } from "@/components/ui/sonner";

export default async function SavedArticlesPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    redirect("/login");
  }

  const savedArticles = await prisma.savedArticle.findMany({
    where: { userId },
    include: { 
      article: {
        include: {
          category: true
        }
      } 
    },
    orderBy: { createdAt: 'desc' }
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
            <span className="text-gray-900 font-medium">Bài viết đã lưu</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
              <Bookmark size={28} className="fill-current" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-gray-900 uppercase">
                BÀI VIẾT ĐÃ LƯU
              </h1>
              <p className="text-gray-500 text-sm font-medium">
                Bạn đang có <span className="text-red-600 font-bold">{savedArticles.length}</span> bài viết trong danh sách lưu trữ
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <SavedArticlesList initialArticles={savedArticles} />
      </div>
      <Toaster position="top-center" />
    </div>
  );
}
