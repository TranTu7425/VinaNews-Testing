'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcrypt";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function updateProfile(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  
  if (!userId) {
    return { error: "Bạn cần đăng nhập để thực hiện hành động này." };
  }

  const name = formData.get("name") as string;
  let image = formData.get("image") as string;
  const birthday = formData.get("birthday") as string;
  const gender = formData.get("gender") as string;
  const phone = formData.get("phone") as string;
  const address = formData.get("address") as string;
  const education = formData.get("education") as string;
  const occupation = formData.get("occupation") as string;

  try {
    // Lấy dữ liệu hiện tại của user để giữ lại các trường không có trong formData
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!currentUser) {
      return { error: "Không tìm thấy người dùng." };
    }

    // Xử lý tải ảnh lên
    const imageFile = formData.get("imageFile");
    let isFileUploaded = false;
    
    if (imageFile && typeof imageFile !== "string" && "size" in imageFile && imageFile.size > 0) {
      const file = imageFile as any; // Cast as any to avoid type issues with File/Blob
      
      // Kiểm tra định dạng tệp
      const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!validTypes.includes(file.type)) {
        return { error: "Định dạng tệp không hợp lệ. Vui lòng tải lên ảnh (JPG, PNG, WEBP, GIF)." };
      }

      // Kiểm tra dung lượng (tối đa 5MB)
      if (file.size > 5 * 1024 * 1024) {
        return { error: "Dung lượng ảnh quá lớn. Vui lòng chọn ảnh dưới 5MB." };
      }

      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const fileExtension = path.extname(file.name || "avatar.jpg") || ".jpg";
        const filename = `${userId}-${Date.now()}${fileExtension}`;
        const uploadDir = path.join(process.cwd(), "public", "uploads", "profiles");
        
        await mkdir(uploadDir, { recursive: true });
        await writeFile(path.join(uploadDir, filename), buffer);
        image = `/uploads/profiles/${filename}`;
        isFileUploaded = true;
      } catch (error) {
        console.error("Upload image error:", error);
        return { error: "Có lỗi xảy ra khi lưu tệp ảnh." };
      }
    }

    const dataToUpdate: any = {};
    if (formData.has("name")) dataToUpdate.name = name;
    if (formData.has("image") || isFileUploaded) {
      dataToUpdate.image = image;
    }
    if (formData.has("birthday")) dataToUpdate.birthday = birthday ? new Date(birthday) : null;
    if (formData.has("gender")) dataToUpdate.gender = gender;
    if (formData.has("phone")) dataToUpdate.phone = phone;
    if (formData.has("address")) dataToUpdate.address = address;
    if (formData.has("education")) dataToUpdate.education = education;
    if (formData.has("occupation")) dataToUpdate.occupation = occupation;

    await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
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
