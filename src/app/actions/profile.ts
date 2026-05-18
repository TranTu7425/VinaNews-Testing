'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcrypt";

export async function updateProfile(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  
  if (!userId) {
    return { error: "Bạn cần đăng nhập để thực hiện hành động này." };
  }

  const name = formData.get("name") as string;
  const image = formData.get("image") as string;
  const birthday = formData.get("birthday") as string;
  const gender = formData.get("gender") as string;
  const phone = formData.get("phone") as string;
  const address = formData.get("address") as string;
  const education = formData.get("education") as string;
  const occupation = formData.get("occupation") as string;

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        image,
        birthday: birthday ? new Date(birthday) : null,
        gender,
        phone,
        address,
        education,
        occupation,
      },
    });

    revalidatePath("/profile");
    return { success: "Cập nhật thông tin thành công!" };
  } catch (error) {
    console.error("Update profile error:", error);
    return { error: "Có lỗi xảy ra khi cập nhật thông tin." };
  }
}

export async function changePassword(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  
  if (!userId) {
    return { error: "Bạn cần đăng nhập để thực hiện hành động này." };
  }

  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (newPassword !== confirmPassword) {
    return { error: "Mật khẩu xác nhận không khớp." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.password) {
      return { error: "Không tìm thấy thông tin người dùng." };
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return { error: "Mật khẩu hiện tại không chính xác." };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { success: "Đổi mật khẩu thành công!" };
  } catch (error) {
    console.error("Change password error:", error);
    return { error: "Có lỗi xảy ra khi đổi mật khẩu." };
  }
}

export async function deleteAccount() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  
  if (!userId) {
    return { error: "Bạn cần đăng nhập để thực hiện hành động này." };
  }

  try {
    await prisma.user.delete({
      where: { id: userId },
    });

    return { success: "Tài khoản của bạn đã được xóa." };
  } catch (error) {
    console.error("Delete account error:", error);
    return { error: "Có lỗi xảy ra khi xóa tài khoản." };
  }
}
