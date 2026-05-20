import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  LayoutDashboard, 
  Newspaper, 
  Users, 
  MessageSquare, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  LogOut,
  Bell
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!isAdminEmail(session?.user?.email)) {
    redirect("/");
  }

  const menuItems = [
    { label: "Tổng quan", icon: <LayoutDashboard className="h-5 w-5" />, href: "/admin" },
    { label: "Bài viết", icon: <Newspaper className="h-5 w-5" />, href: "/admin/articles" },
    { label: "Bình luận", icon: <MessageSquare className="h-5 w-5" />, href: "/admin/comments" },
    { label: "Người dùng", icon: <Users className="h-5 w-5" />, href: "/admin/users" },
    { label: "Cấu hình", icon: <Settings className="h-5 w-5" />, href: "/admin/settings" },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-72 border-r bg-white text-gray-900 shadow-sm transition-transform">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center border-b px-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tighter text-red-600">
                VINA<span className="text-gray-900 font-bold">ADMIN</span>
              </span>
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto py-6">
            <div className="px-4 mb-4">
              <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Thực đơn chính</p>
              <ul className="space-y-1">
                {menuItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all group"
                    >
                      <span className="text-gray-400 group-hover:text-red-600 transition-colors">
                        {item.icon}
                      </span>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t p-6">
            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
              <div className="h-10 w-10 shrink-0 rounded-full bg-red-600 flex items-center justify-center text-white font-bold shadow-sm shadow-red-200">
                {session?.user?.name?.[0] || "A"}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-bold text-gray-900">{session?.user?.name}</p>
                <p className="truncate text-[10px] uppercase font-bold text-gray-400 tracking-tight">Admin Level</p>
              </div>
              <Link href="/" title="Đăng xuất" className="text-gray-400 hover:text-red-600 transition-colors">
                <LogOut className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pl-72 transition-all">
        {/* Top Header for Admin */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white/80 px-10 backdrop-blur-md">
          <div className="flex items-center gap-3 text-sm font-medium text-gray-500">
            <Link href="/admin" className="hover:text-red-600 transition-colors">Trang quản trị</Link>
            <ChevronRight className="h-4 w-4 text-gray-300" />
            <span className="text-gray-900">VinaNews</span>
          </div>
          <div className="flex items-center gap-4">
            <IconButton icon={<Bell className="h-5 w-5" />} />
            <div className="h-8 w-[1px] bg-gray-100" />
            <Link href="/" className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-red-600 transition-colors uppercase tracking-wider">
              Xem trang chủ
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </header>

        <div className="p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      <Toaster position="top-center" />
    </div>
  );
}

function IconButton({ icon }: { icon: React.ReactNode }) {
  return (
    <button className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all">
      {icon}
    </button>
  );
}

