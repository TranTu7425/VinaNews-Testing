'use client'

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"

interface LoginFormProps {
  onSuccess?: () => void
  onSwitchToRegister?: () => void
}

export default function LoginForm({ onSuccess, onSwitchToRegister }: LoginFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchParams.get("registered")) {
      setError(null)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (res?.error) {
        if (res.error === "CredentialsSignin") {
          setError("Email hoặc mật khẩu không chính xác")
        } else {
          setError(res.error)
        }
      } else {
        if (onSuccess) {
          onSuccess()
        }
        router.refresh()
      }
    } catch (err) {
      setError("Đã có lỗi xảy ra. Vui lòng thử lại sau.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="p-8 md:p-12">
        <div className="text-center mb-10">
          <div className="inline-block mb-6">
            <span className="text-3xl font-black tracking-tighter text-red-600">VINA<span className="text-gray-900">NEWS</span></span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Chào mừng trở lại</h1>
          <p className="text-gray-500 text-sm mt-2 font-medium">Đăng nhập để cập nhật tin tức dành riêng cho bạn</p>
        </div>

        {searchParams.get("registered") && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-600 text-green-600 text-sm font-bold rounded-r-xl">
            Đăng ký thành công! Vui lòng đăng nhập.
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-600 text-red-600 text-sm font-bold rounded-r-xl animate-in fade-in slide-in-from-left-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4">Địa chỉ Email</label>
            <input 
              type="email" 
              name="email" 
              required
              placeholder="name@example.com"
              className="w-full h-14 rounded-2xl px-6 bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all outline-none text-sm font-medium"
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center px-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Mật khẩu</label>
              <button type="button" className="text-[10px] font-black uppercase tracking-[0.2em] text-red-600 hover:underline">Quên mật khẩu?</button>
            </div>
            <input 
              type="password" 
              name="password" 
              required
              placeholder="••••••••"
              className="w-full h-14 rounded-2xl px-6 bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all outline-none text-sm font-medium"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full h-14 bg-gray-900 text-white font-black rounded-2xl hover:bg-red-600 transition-all uppercase tracking-widest text-sm shadow-xl shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Đang xử lý..." : "Đăng nhập ngay"}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-gray-500 text-sm font-medium">
            Chưa có tài khoản?{" "}
            <button 
              onClick={onSwitchToRegister}
              className="text-red-600 font-black hover:underline uppercase tracking-tighter"
            >
              Đăng ký miễn phí
            </button>
          </p>
        </div>
      </div>
      
      <p className="pb-8 text-center text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">
        © 2026 VinaNews • Bảo mật & Điều khoản
      </p>
    </div>
  )
}
