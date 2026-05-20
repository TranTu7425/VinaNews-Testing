import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { redirect } from "next/navigation";
import { getAdminArticles, getCategories } from "@/app/actions/admin";
import { AdminArticleClient } from "./AdminArticleClient";

export default async function AdminArticlesPage() {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) {
    redirect("/");
  }

  const articles = await getAdminArticles();
  const categories = await getCategories();

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">Quản lý bài viết</h1>
      <AdminArticleClient initialArticles={articles} categories={categories} />
    </div>
  );
}
