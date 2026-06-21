import Link from "next/link"
import { prisma } from "@/lib/prisma"
import WeatherWidget from "@/components/WeatherWidget"
import { getServerSession } from "next-auth"
import { authOptions } from "@/auth"
import AuthModal from "@/components/AuthModal"
import UserMenu from "@/components/UserMenu"
import SearchInput from "@/components/SearchInput"
import NotificationBell from "@/components/NotificationBell"
import { Suspense } from "react"
import { isAdminUser } from "@/lib/admin"

export default async function Navbar() {
  const session = await getServerSession(authOptions)
  const isAdmin = isAdminUser(session)
  const categories = await prisma.category.findMany({
    where: { published: true },
    take: 12,
    orderBy: {
      articles: {
        _count: 'desc'
      }
    }
  })

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 min-h-[113px]">
      <div className="container mx-auto">
        {/* Top Bar */}
        <div className="flex h-12 items-center justify-between px-4 text-xs border-b">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-gray-500 font-medium">
              <span className="text-red-600 font-bold uppercase tracking-tighter">Mới nhất</span>
              <span className="inline-block min-w-[150px]">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="hidden md:block h-4 w-px bg-gray-200" />
            <div className="min-w-[120px]">
              <WeatherWidget />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-4">
              <Link href="/rss" className="text-gray-500 hover:text-red-600 flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>
                RSS
              </Link>
            </div>
            <div className="flex items-center gap-4 font-bold min-w-[140px] justify-end">
              {session ? (
                <div className="flex items-center gap-3">
                  <NotificationBell />
                  <UserMenu user={session.user || {}} isAdmin={isAdmin} />
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <AuthModal initialMode="login">
                    <button className="hover:text-red-600 transition-colors cursor-pointer whitespace-nowrap">Đăng nhập</button>
                  </AuthModal>
                  <span className="text-gray-300">|</span>
                  <AuthModal initialMode="register">
                    <button className="hover:text-red-600 transition-colors cursor-pointer whitespace-nowrap">Đăng ký</button>
                  </AuthModal>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Nav */}
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl font-black tracking-tighter text-red-600">VINA<span className="text-gray-900">NEWS</span></span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link href="/" className="hover:text-red-600 transition-colors">Trang chủ</Link>
              {categories.map((category) => (
                <Link 
                  key={category.id} 
                  href={`/category/${category.slug}`}
                  className="hover:text-red-600 transition-colors whitespace-nowrap"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden lg:block">
              <Suspense fallback={<div className="h-9 w-64 bg-gray-100 rounded-full animate-pulse" />}>
                <SearchInput />
              </Suspense>
            </div>
            <button className="md:hidden p-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-menu"><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
