'use client'

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface RegisterFormProps {
  onSuccess?: () => void
  onSwitchToLogin?: () => void
}

export default function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp")
      setLoading(false)
      return
    }

    // Password strength validation: at least 8 chars, uppercase, lowercase, number, special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/
    if (!passwordRegex.test(password)) {
      setError("Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ in hoa, chữ in thường, số và ký tự đặc biệt")
      setLoading(false)
      return
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })

      if (res.ok) {
        if (onSuccess) {
          onSuccess()
        } else {
          router.push("/login?registered=true")
        }
      } else {
        const data = await res.json()
        setError(data.message || "Đã có lỗi xảy ra khi đăng ký")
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
          <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Tạo tài khoản mới</h1>
          <p className="text-gray-500 text-sm mt-2 font-medium">Tham gia cộng đồng độc giả VinaNews ngay hôm nay</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-600 text-red-600 text-sm font-bold rounded-r-xl animate-in fade-in slide-in-from-left-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4">Họ và tên</label>
            <input 
              type="text" 
              name="name" 
              required
              placeholder="Nguyễn Văn A"
              className="w-full h-14 rounded-2xl px-6 bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all outline-none text-sm font-medium"
            />
          </div>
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
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4">Mật khẩu</label>
            <input 
              type="password" 
              name="password" 
              required
              placeholder="••••••••"
              className="w-full h-14 rounded-2xl px-6 bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all outline-none text-sm font-medium"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4">Xác nhận mật khẩu</label>
            <input 
              type="password" 
              name="confirmPassword" 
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
            {loading ? "Đang xử lý..." : "Đăng ký tài khoản"}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-gray-500 text-sm font-medium">
            Đã có tài khoản?{" "}
            <button 
              onClick={onSwitchToLogin}
              className="text-red-600 font-black hover:underline uppercase tracking-tighter"
            >
              Đăng nhập ngay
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
