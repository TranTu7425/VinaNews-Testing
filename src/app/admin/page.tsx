import { authOptions } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { isAdminEmail } from "@/lib/admin"
import Link from "next/link"
import { decodeHTMLEntities } from "@/lib/utils"

export default async function AdminPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/login")
  }

  if (!isAdminEmail(session.user.email)) {
    redirect("/")
  }

  const [userCount, articleCount, publishedArticleCount, commentCount, latestArticles] = await Promise.all([
    prisma.user.count(),
    prisma.article.count(),
    prisma.article.count({ where: { published: true } }),
    prisma.comment.count(),
    prisma.article.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ])

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">Trang quản trị</h1>
        <p className="text-gray-600">Tổng quan dữ liệu hệ thống VinaNews.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border p-4 bg-white">
          <p className="text-sm text-gray-500">Người dùng</p>
          <p className="text-2xl font-bold mt-2">{userCount}</p>
        </div>
        <div className="rounded-lg border p-4 bg-white">
          <p className="text-sm text-gray-500">Bài viết</p>
          <p className="text-2xl font-bold mt-2">{articleCount}</p>
        </div>
        <div className="rounded-lg border p-4 bg-white">
          <p className="text-sm text-gray-500">Bài đã xuất bản</p>
          <p className="text-2xl font-bold mt-2">{publishedArticleCount}</p>
        </div>
        <div className="rounded-lg border p-4 bg-white">
          <p className="text-sm text-gray-500">Bình luận</p>
          <p className="text-2xl font-bold mt-2">{commentCount}</p>
        </div>
      </div>

      <section className="rounded-lg border bg-white">
        <div className="px-4 py-3 border-b">
          <h2 className="text-lg font-semibold">Bài viết mới nhất</h2>
        </div>
        <div className="divide-y">
          {latestArticles.map((article) => (
            <div key={article.id} className="px-4 py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Link href={`/article/${article.slug}`} className="font-medium hover:text-red-600 line-clamp-1">
                  {decodeHTMLEntities(article.title)}
                </Link>
                <p className="text-sm text-gray-500 mt-1">
                  {article.category.name} • {new Date(article.createdAt).toLocaleString("vi-VN")}
                </p>
              </div>
              <span
                className={`shrink-0 text-xs px-2 py-1 rounded-full ${
                  article.published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                }`}
              >
                {article.published ? "Đã xuất bản" : "Nháp"}
              </span>
            </div>
          ))}
          {latestArticles.length === 0 && (
            <div className="px-4 py-6 text-sm text-gray-500">Chưa có bài viết nào.</div>
          )}
        </div>
      </section>
    </div>
  )
}
