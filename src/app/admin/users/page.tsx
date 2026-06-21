import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { isAdminUser } from "@/lib/admin";
import { redirect } from "next/navigation";
import { getAdminUsers } from "@/app/actions/admin";
import { AdminUserClient } from "./AdminUserClient";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  if (!isAdminUser(session)) {
    redirect("/");
  }

  const users = await getAdminUsers();

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">Quản lý người dùng</h1>
      <AdminUserClient initialUsers={users} currentUserId={(session?.user as any)?.id} />
    </div>
  );
}
