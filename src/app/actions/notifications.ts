'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getNotifications() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) return [];

  try {
    return await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
  } catch (error) {
    console.error("Fetch notifications error:", error);
    return [];
  }
}

export async function markAsRead(id: string) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Không có quyền" };

  try {
    await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Lỗi khi cập nhật" };
  }
}

export async function createNotification(userId: string, type: string, title: string, message: string, link: string) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        link
      }
    });
  } catch (error) {
    console.error("Create notification error:", error);
  }
}
