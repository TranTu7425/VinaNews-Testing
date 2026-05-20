'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";
import { revalidatePath } from "next/cache";
import slugify from "slugify";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) {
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
