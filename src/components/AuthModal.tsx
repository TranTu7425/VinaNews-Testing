'use client'

import { useState } from "react"
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import LoginForm from "@/components/LoginForm"
import RegisterForm from "@/components/RegisterForm"

interface AuthModalProps {
  initialMode?: 'login' | 'register'
  children: React.ReactNode
}

export default function AuthModal({ initialMode = 'login', children }: AuthModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<'login' | 'register'>(initialMode)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="sr-only">
          {mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {mode === 'login' ? 'Đăng nhập vào tài khoản VinaNews của bạn' : 'Tạo tài khoản VinaNews mới'}
        </DialogDescription>
        {mode === 'login' ? (
          <div className="bg-white rounded-2xl overflow-hidden">
            <LoginForm 
              onSuccess={() => setIsOpen(false)} 
              onSwitchToRegister={() => setMode('register')} 
            />
          </div>
        ) : (
          <div className="bg-white rounded-2xl overflow-hidden">
            <RegisterForm 
              onSuccess={() => setMode('login')} 
              onSwitchToLogin={() => setMode('login')} 
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
