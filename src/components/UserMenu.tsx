'use client'

import { signOut } from "next-auth/react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useState } from "react"
import { User, Bookmark, History, Heart, LogOut, ChevronDown, Shield } from "lucide-react"
import Link from "next/link"

interface UserMenuProps {
  user: {
    name?: string | null
    email?: string | null
  }
  isAdmin?: boolean
}

export default function UserMenu({ user, isAdmin = false }: UserMenuProps) {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)

  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: "/" })
    setIsLogoutDialogOpen(false)
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors font-bold cursor-pointer outline-none group">
            <span>Chào, <span className="text-red-600">{user.name || user.email}</span></span>
            <ChevronDown size={14} className="group-data-[state=open]:rotate-180 transition-transform" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>Tài khoản của tôi</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/profile" className="flex items-center gap-3">
              <User size={16} />
              <span>Thông tin chung</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/saved-articles" className="flex items-center gap-3">
              <Bookmark size={16} />
              <span>Bài viết đã lưu</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/reading-history" className="flex items-center gap-3">
              <History size={16} />
              <span>Lịch sử đọc</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/following" className="flex items-center gap-3">
              <Heart size={16} />
              <span>Danh mục yêu thích</span>
            </Link>
          </DropdownMenuItem>
          {isAdmin && (
            <DropdownMenuItem asChild>
              <Link href="/admin" className="flex items-center gap-3">
                <Shield size={16} />
                <span>Trang quản trị</span>
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => setIsLogoutDialogOpen(true)}
            className="text-red-600 focus:text-red-600 focus:bg-red-50"
          >
            <LogOut size={16} className="mr-3" />
            <span>Đăng xuất</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden rounded-2xl border-none shadow-2xl">
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <LogOut size={32} />
            </div>
            
            <DialogTitle className="text-xl font-black text-gray-900 uppercase tracking-tight mb-2">
              Xác nhận đăng xuất
            </DialogTitle>
            <DialogDescription className="text-gray-500 font-medium mb-8">
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản VinaNews không?
            </DialogDescription>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setIsLogoutDialogOpen(false)}
                className="h-12 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-all uppercase tracking-widest text-xs"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleLogout}
                className="h-12 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all uppercase tracking-widest text-xs shadow-lg shadow-red-200"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
