import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/auth"
import RegisterForm from "@/components/RegisterForm"

export default async function RegisterPage() {
  const session = await getServerSession(authOptions)
  if (session) redirect("/")

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gray-50/50 py-12">
      <RegisterForm />
    </div>
  )
}
