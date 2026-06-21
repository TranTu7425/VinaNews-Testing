import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { redirect } from "next/navigation";
import { getAdminCategories } from "@/app/actions/admin";
import { AdminCategoryClient } from "./AdminCategoryClient";

export default async function AdminCategoriesPage() {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) {
    redirect("/");
  }

  const categories = await getAdminCategories();

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">Quản lý danh mục</h1>
      <AdminCategoryClient initialCategories={categories} />
    </div>
  );
}
