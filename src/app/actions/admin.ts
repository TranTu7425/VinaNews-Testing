'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdminUser, isAdminEmail } from "@/lib/admin";
import { revalidatePath } from "next/cache";
import slugify from "slugify";
import { createNotification } from "@/app/actions/notifications";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!isAdminUser(session)) {
    throw new Error("Unauthorized");
  }
}

export async function getAdminArticles() {
  await checkAdmin();
  return await prisma.article.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: true,
      tags: true
    }
  });
}

export async function deleteArticle(id: string) {
  await checkAdmin();
  await prisma.article.delete({ where: { id } });
  revalidatePath("/admin/articles");
}

export async function togglePublish(id: string, published: boolean) {
  await checkAdmin();
  await prisma.article.update({
    where: { id },
    data: { published }
  });
  revalidatePath("/admin/articles");
}

export async function upsertArticle(formData: FormData) {
  await checkAdmin();
  
  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const excerpt = formData.get("excerpt") as string;
  const categoryId = formData.get("categoryId") as string;
  const imageUrl = formData.get("imageUrl") as string;
  const published = formData.get("published") === "on";
  const tagsString = formData.get("tags") as string;

  const baseSlug = slugify(title, { lower: true, strict: true, locale: 'vi' });
  const finalSlug = id ? undefined : `${baseSlug}-${Date.now()}`;

  const tagNames = tagsString.split(',').map(t => t.trim()).filter(t => t !== "");
  
  const data: any = {
    title,
    content,
    excerpt,
    imageUrl,
    published,
    category: { connect: { id: categoryId } },
    tags: {
      set: [], // Clear existing tags
      connectOrCreate: tagNames.map(name => ({
        where: { name },
        create: { name, slug: slugify(name, { lower: true, strict: true, locale: 'vi' }) }
      }))
    }
  };

  if (finalSlug) data.slug = finalSlug;

  if (id) {
    await prisma.article.update({
      where: { id },
      data
    });
  } else {
    await prisma.article.create({ data });
  }

  revalidatePath("/admin/articles");
  return { success: true };
}

export async function getCategories() {
  return await prisma.category.findMany({ orderBy: { name: 'asc' } });
}

export async function getAdminCategories() {
  await checkAdmin();
  return await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { articles: true }
      }
    }
  });
}

export async function upsertCategory(formData: FormData) {
  await checkAdmin();
  
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  
  if (!name || name.trim() === "") {
    throw new Error("Tên danh mục không được để trống");
  }

  const slug = slugify(name, { lower: true, strict: true, locale: 'vi' });

  // Check if category with this slug already exists (and has a different ID)
  const existingCategory = await prisma.category.findFirst({
    where: { slug }
  });

  if (existingCategory && existingCategory.id !== id) {
    throw new Error("Danh mục với tên này hoặc đường dẫn (slug) này đã tồn tại");
  }

  const data = {
    name: name.trim(),
    slug
  };

  if (id) {
    await prisma.category.update({
      where: { id },
      data
    });
  } else {
    await prisma.category.create({
      data
    });
  }

  revalidatePath("/admin/categories");
  revalidatePath("/admin/articles");
  revalidatePath("/");
  return { success: true };
}

export async function deleteCategory(id: string) {
  await checkAdmin();

  // Check if there are articles under this category
  const articlesCount = await prisma.article.count({
    where: { categoryId: id }
  });

  if (articlesCount > 0) {
    throw new Error(`Không thể xóa danh mục vì đang chứa ${articlesCount} bài viết.`);
  }

  await prisma.category.delete({
    where: { id }
  });

  revalidatePath("/admin/categories");
  revalidatePath("/admin/articles");
  revalidatePath("/");
  return { success: true };
}

export async function getAdminUsers() {
  await checkAdmin();
  const users = await prisma.user.findMany({
    orderBy: { email: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      isLocked: true,
      _count: {
        select: { comments: true }
      }
    }
  });

  // Self-healing: Auto promote existing config admins in DB if their role is still USER
  for (const user of users) {
    if (user.email && isAdminEmail(user.email) && user.role !== "ADMIN") {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: "ADMIN" }
      });
      user.role = "ADMIN";
    }
  }

  return users.map(user => ({
    ...user,
    isConfigAdmin: isAdminEmail(user.email)
  }));
}

export async function toggleUserLock(userId: string, isLocked: boolean) {
  await checkAdmin();
  
  // Prevent locking oneself
  const session = await getServerSession(authOptions);
  if (session?.user && (session.user as any).id === userId) {
    throw new Error("Bạn không thể tự khóa tài khoản của chính mình.");
  }

  // Prevent locking config admins
  const userToLock = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true }
  });
  if (userToLock && isAdminEmail(userToLock.email) && isLocked) {
    throw new Error("Không thể khóa tài khoản của Admin được cấu hình trong hệ thống (file .env).");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { isLocked }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateUserRole(userId: string, role: string) {
  await checkAdmin();
  
  // Validate role
  if (role !== "USER" && role !== "ADMIN") {
    throw new Error("Vai trò không hợp lệ.");
  }

  // Prevent demoting oneself
  const session = await getServerSession(authOptions);
  if (session?.user && (session.user as any).id === userId && role !== "ADMIN") {
    throw new Error("Bạn không thể tự hạ quyền ADMIN của chính mình.");
  }

  // Prevent demoting config admins
  const userToUpdate = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true }
  });
  if (userToUpdate && isAdminEmail(userToUpdate.email) && role !== "ADMIN") {
    throw new Error("Không thể hạ quyền của Admin được cấu hình trong hệ thống (file .env).");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function toggleCategoryPublish(id: string, published: boolean) {
  await checkAdmin();
  await prisma.category.update({
    where: { id },
    data: { published }
  });
  revalidatePath("/admin/categories");
  revalidatePath("/admin/articles");
  revalidatePath("/");
  return { success: true };
}

export async function dismissCommentReports(commentId: string) {
  await checkAdmin();

  // 1. Get comment to read reports before clearing
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { reports: true, article: { select: { slug: true } } }
  });

  // 2. Clear reports in database
  await prisma.comment.update({
    where: { id: commentId },
    data: { reports: null }
  });

  // 3. Send notification to reporters
  if (comment?.reports) {
    try {
      const reports = JSON.parse(comment.reports);
      if (Array.isArray(reports)) {
        const articleLink = comment.article?.slug ? `/article/${comment.article.slug}` : "";
        for (const report of reports) {
          if (report.userId) {
            await createNotification(
              report.userId,
              "REPORT_PROCESSED",
              "Báo cáo đã được xử lý",
              "Báo cáo của bạn về bình luận đã được xử lý. Cảm ơn sự đóng góp của bạn!",
              articleLink
            );
          }
        }
      }
    } catch (e) {
      console.error("Error sending notifications on dismiss reports:", e);
    }
  }

  revalidatePath("/admin/comments");
  return { success: true };
}

export async function deleteCommentAdmin(commentId: string) {
  await checkAdmin();

  // 1. Get comment to read reports before deleting
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { reports: true, article: { select: { slug: true } } }
  });

  // 2. Delete comment
  await prisma.comment.delete({
    where: { id: commentId }
  });

  // 3. Send notification to reporters
  if (comment?.reports) {
    try {
      const reports = JSON.parse(comment.reports);
      if (Array.isArray(reports)) {
        const articleLink = comment.article?.slug ? `/article/${comment.article.slug}` : "";
        for (const report of reports) {
          if (report.userId) {
            await createNotification(
              report.userId,
              "REPORT_PROCESSED",
              "Báo cáo đã được xử lý",
              "Báo cáo của bạn về bình luận đã được xử lý. Cảm ơn sự đóng góp của bạn!",
              articleLink
            );
          }
        }
      }
    } catch (e) {
      console.error("Error sending notifications on delete comment:", e);
    }
  }

  revalidatePath("/admin/comments");
  return { success: true };
}
