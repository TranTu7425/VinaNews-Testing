import { authOptions } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { isAdminEmail } from "@/lib/admin"
import Link from "next/link"
import { decodeHTMLEntities } from "@/lib/utils"
import { Newspaper, ChevronRight, Users, MessageSquare, CheckCircle } from "lucide-react"

export default async function AdminPage() {
  const session = await getServerSession(authOptions)

  if (!isAdminEmail(session?.user?.email)) {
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
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Tổng quan</h1>
          <p className="text-gray-500 mt-1 font-medium">Báo cáo dữ liệu hệ thống VinaNews.</p>
        </div>
        <div className="flex items-center gap-2">
           <div className="flex -space-x-2">
              {[1,2,3].map(i => (
                <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-gray-200" />
              ))}
           </div>
           <span className="text-xs font-bold text-gray-400 ml-2 uppercase tracking-widest">Đang trực tuyến</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Tổng bài viết" 
          value={articleCount} 
          icon={<Newspaper className="h-6 w-6" />} 
          color="bg-red-50 text-red-600"
          href="/admin/articles"
        />
        <StatsCard 
          title="Người dùng" 
          value={userCount} 
          icon={<Users className="h-6 w-6" />} 
          color="bg-blue-50 text-blue-600"
        />
        <StatsCard 
          title="Đã xuất bản" 
          value={publishedArticleCount} 
          icon={<CheckCircle className="h-6 w-6" />} 
          color="bg-green-50 text-green-600"
        />
        <StatsCard 
          title="Bình luận" 
          value={commentCount} 
          icon={<MessageSquare className="h-6 w-6" />} 
          color="bg-purple-50 text-purple-600"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Latest Articles Table */}
        <div className="xl:col-span-2 rounded-2xl border bg-white shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b flex justify-between items-center bg-gray-50/30">
            <h2 className="text-lg font-bold text-gray-900">Bài viết mới cập nhật</h2>
            <Link href="/admin/articles" className="text-xs font-black text-red-600 uppercase tracking-widest hover:underline">
              Tất cả bài viết
            </Link>
          </div>
          <div className="divide-y border-t">
            {latestArticles.map((article) => (
              <div key={article.id} className="px-8 py-5 flex items-center justify-between gap-6 hover:bg-gray-50/50 transition-colors">
                <div className="min-w-0 flex items-center gap-4">
                  <div className="h-10 w-10 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 font-bold text-xs uppercase">
                    {article.category.name.substring(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 truncate text-sm md:text-base">{decodeHTMLEntities(article.title)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-bold text-red-600 uppercase tracking-tighter">{article.category.name}</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-400">{new Date(article.createdAt).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`hidden sm:inline-block text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full ${
                    article.published ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"
                  }`}>
                    {article.published ? "Đã đăng" : "Bản nháp"}
                  </span>
                  <Link href={`/admin/articles?id=${article.id}`} className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                    <ChevronRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            ))}
            {latestArticles.length === 0 && (
              <div className="px-8 py-12 text-center">
                <p className="text-gray-400 font-medium italic text-sm">Chưa có bài viết nào trong hệ thống.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Side Stats */}
        <div className="space-y-8">
          <div className="rounded-2xl border bg-white p-8 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Lối tắt nhanh</h2>
            <div className="grid grid-cols-1 gap-3">
              <QuickActionLink 
                href="/admin/articles?action=new" 
                label="Đăng bài mới" 
                icon={<Newspaper className="h-5 w-5" />} 
                color="text-red-600 bg-red-50"
              />
              <QuickActionLink 
                href="/admin/settings" 
                label="Cấu hình hệ thống" 
                icon={<Settings className="h-5 w-5" />} 
                color="text-gray-600 bg-gray-50"
                disabled
              />
            </div>
          </div>

          <div className="rounded-2xl border bg-red-600 p-8 shadow-lg shadow-red-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-red-100 text-xs font-bold uppercase tracking-widest mb-2">Thông báo</p>
              <h3 className="text-xl font-bold mb-4">Bạn có bình luận mới chưa duyệt!</h3>
              <Link href="/admin/comments" className="inline-flex items-center gap-2 bg-white text-red-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors">
                Xem ngay
              </Link>
            </div>
            <MessageSquare className="absolute -bottom-4 -right-4 h-32 w-32 text-red-500 opacity-20 group-hover:scale-110 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  )
}

function StatsCard({ title, value, icon, color, href }: { title: string, value: number, icon: React.ReactNode, color: string, href?: string }) {
  const content = (
    <div className={`rounded-2xl border bg-white p-6 shadow-sm transition-all hover:shadow-md ${href ? 'hover:border-red-200' : ''}`}>
      <div className="flex justify-between items-start">
        <div className={`p-3 rounded-xl ${color}`}>
          {icon}
        </div>
      </div>
      <div className="mt-6">
        <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{title}</p>
        <p className="text-4xl font-black text-gray-900 mt-1">{value.toLocaleString()}</p>
      </div>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

function QuickActionLink({ href, label, icon, color, disabled }: { href: string, label: string, icon: React.ReactNode, color: string, disabled?: boolean }) {
  if (disabled) {
    return (
      <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50/50 grayscale opacity-60 cursor-not-allowed">
        <div className={`p-2.5 rounded-lg ${color}`}>
          {icon}
        </div>
        <span className="text-sm font-bold text-gray-400">{label}</span>
      </div>
    )
  }

  return (
    <Link href={href} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-red-200 hover:bg-red-50/30 transition-all group">
      <div className={`p-2.5 rounded-lg transition-transform group-hover:scale-110 ${color}`}>
        {icon}
      </div>
      <span className="text-sm font-bold text-gray-700 transition-colors group-hover:text-red-600">{label}</span>
    </Link>
  )
}

function Settings({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
  )
}
