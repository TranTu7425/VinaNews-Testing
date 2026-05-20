'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile, changePassword, deleteAccount } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { signOut } from "next-auth/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { User, Mail, Lock, Calendar, UserCircle, Phone, MapPin, GraduationCap, Briefcase, Trash2, Camera } from "lucide-react";

interface ProfileFormProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    birthday?: Date | null;
    gender?: string | null;
    phone?: string | null;
    address?: string | null;
    education?: string | null;
    occupation?: string | null;
  };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const [loading, setLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(user.image || null);
  const router = useRouter();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  async function handleUpdateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(event.currentTarget);
      const result = await updateProfile(formData);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.success);
        router.refresh();
      }
    } catch (error: any) {
      console.error("Profile update error:", error);
      toast.error("Có lỗi xảy ra: " + (error.message || "Không thể kết nối đến máy chủ"));
    } finally {
      setLoading(false);
    }
  }

  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const result = await changePassword(formData);

    setLoading(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(result.success);
      (event.target as HTMLFormElement).reset();
    }
  }

  async function handleDeleteAccount() {
    setIsDeleting(true);
    const result = await deleteAccount();
    setIsDeleting(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(result.success);
      signOut({ callbackUrl: "/" });
    }
  }

  const formatDate = (date: Date | null | undefined) => {
    if (!date) return "";
    return new Date(date).toISOString().split('T')[0];
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      {/* Section: Thông tin tài khoản */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-red-600" />
            Thông tin tài khoản
          </CardTitle>
        </CardHeader>
        <form onSubmit={handleUpdateProfile}>
          <CardContent className="space-y-6">
            {/* Ảnh đại diện */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-4">
              <Avatar className="h-24 w-24 border-2 border-gray-100">
                <AvatarImage src={imagePreview || ""} alt={user.name || "User"} />
                <AvatarFallback className="text-2xl bg-red-50 text-red-600 font-bold">
                  {user.name?.substring(0, 2).toUpperCase() || "VN"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-grow space-y-2 w-full">
                <Label htmlFor="imageFile" className="font-bold">Ảnh đại diện</Label>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    <Input
                      id="imageFile"
                      name="imageFile"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => document.getElementById('imageFile')?.click()}
                      className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Camera className="h-4 w-4" />
                      Tải ảnh từ thiết bị
                    </Button>
                    
                    {imagePreview !== user.image && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          setImagePreview(user.image || null);
                          const fileInput = document.getElementById('imageFile') as HTMLInputElement;
                          if (fileInput) fileInput.value = '';
                        }}
                        className="text-gray-500 hover:text-red-600"
                      >
                        Khôi phục
                      </Button>
                    )}
                  </div>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-200"></span>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-gray-400">Hoặc sử dụng URL</span>
                    </div>
                  </div>

                  <Input
                    id="image"
                    name="image"
                    defaultValue={user.image || ""}
                    placeholder="Dán URL ảnh đại diện tại đây..."
                    className="flex-grow text-xs h-8"
                    onChange={(e) => setImagePreview(e.target.value)}
                  />
                </div>
                <p className="text-[10px] text-gray-400 italic">Dung lượng tối đa 5MB. Hỗ trợ JPG, PNG, WEBP.</p>
              </div>
            </div>

            <Separator />

            {/* Họ tên */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label htmlFor="name" className="font-bold">Họ tên</Label>
              <div className="md:col-span-2 space-y-1">
                <Input
                  id="name"
                  name="name"
                  defaultValue={user.name || ""}
                  placeholder="Chưa có dữ liệu"
                  required
                />
              </div>
            </div>

            <Separator />

            {/* Email */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label className="font-bold">Email</Label>
              <div className="md:col-span-2 flex items-center justify-between">
                <span className="text-gray-600">{user.email || "Chưa có email"}</span>
                <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded-full font-medium">Đã xác thực</span>
              </div>
            </div>

            <Separator />

            {/* Mật khẩu */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label className="font-bold">Mật khẩu</Label>
              <div className="md:col-span-2 flex items-center justify-between">
                <span className="text-gray-400 tracking-widest">•••••••••••••</span>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">Thay đổi</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Đổi mật khẩu</DialogTitle>
                      <DialogDescription>
                        Nhập mật khẩu hiện tại và mật khẩu mới để thay đổi.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleChangePassword} className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Mật khẩu hiện tại</Label>
                        <Input id="currentPassword" name="currentPassword" type="password" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">Mật khẩu mới</Label>
                        <Input id="newPassword" name="newPassword" type="password" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
                        <Input id="confirmPassword" name="confirmPassword" type="password" required />
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={loading}>
                          {loading ? "Đang xử lý..." : "Cập nhật mật khẩu"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-gray-50/50 justify-end border-t py-3">
            <Button type="submit" disabled={loading} className="bg-red-600 hover:bg-red-700">
              {loading ? "Đang lưu..." : "Lưu thay đổi thông tin tài khoản"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Section: Thông tin cá nhân */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-red-600" />
            Thông tin cá nhân
          </CardTitle>
        </CardHeader>
        <form onSubmit={handleUpdateProfile}>
          <CardContent className="space-y-6">
            {/* Ngày sinh */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label htmlFor="birthday" className="font-bold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                Ngày sinh
              </Label>
              <div className="md:col-span-2">
                <Input
                  id="birthday"
                  name="birthday"
                  type="date"
                  defaultValue={formatDate(user.birthday)}
                />
              </div>
            </div>

            <Separator />

            {/* Giới tính */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label htmlFor="gender" className="font-bold flex items-center gap-2">
                <UserCircle className="h-4 w-4 text-gray-400" />
                Giới tính
              </Label>
              <div className="md:col-span-2">
                <Select name="gender" defaultValue={user.gender || "none"}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn giới tính" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Không chia sẻ</SelectItem>
                    <SelectItem value="male">Nam</SelectItem>
                    <SelectItem value="female">Nữ</SelectItem>
                    <SelectItem value="other">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Số điện thoại */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label htmlFor="phone" className="font-bold flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400" />
                Số điện thoại cá nhân
              </Label>
              <div className="md:col-span-2">
                <Input
                  id="phone"
                  name="phone"
                  defaultValue={user.phone || ""}
                  placeholder="Chưa có thông tin"
                />
              </div>
            </div>

            <Separator />

            {/* Địa chỉ */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label htmlFor="address" className="font-bold flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                Địa chỉ
              </Label>
              <div className="md:col-span-2">
                <Input
                  id="address"
                  name="address"
                  defaultValue={user.address || ""}
                  placeholder="Chưa có thông tin"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-gray-50/50 justify-end border-t py-3">
            <Button type="submit" disabled={loading} className="bg-red-600 hover:bg-red-700">
              {loading ? "Đang lưu..." : "Lưu thay đổi thông tin cá nhân"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Section: Công việc và học vấn */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-red-600" />
            Công việc và học vấn
          </CardTitle>
        </CardHeader>
        <form onSubmit={handleUpdateProfile}>
          <CardContent className="space-y-6">
            {/* Học vấn */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label htmlFor="education" className="font-bold flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-gray-400" />
                Bằng cấp / Trình độ học vấn
              </Label>
              <div className="md:col-span-2">
                <Input
                  id="education"
                  name="education"
                  defaultValue={user.education || ""}
                  placeholder="Chưa có thông tin"
                />
              </div>
            </div>

            <Separator />

            {/* Ngành nghề */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <Label htmlFor="occupation" className="font-bold flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-400" />
                Ngành nghề
              </Label>
              <div className="md:col-span-2">
                <Input
                  id="occupation"
                  name="occupation"
                  defaultValue={user.occupation || ""}
                  placeholder="Chưa có thông tin"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-gray-50/50 justify-end border-t py-3">
            <Button type="submit" disabled={loading} className="bg-red-600 hover:bg-red-700">
              {loading ? "Đang lưu..." : "Lưu thay đổi công việc & học vấn"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Section: Xóa tài khoản */}
      <Card className="border-red-100 bg-red-50/30">
        <CardHeader>
          <CardTitle className="text-red-600 flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Vùng nguy hiểm
          </CardTitle>
          <CardDescription>
            Các hành động dưới đây không thể hoàn tác. Hãy cẩn trọng.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-gray-900">Xóa tài khoản</p>
              <p className="text-sm text-gray-500">Toàn bộ dữ liệu, bài viết đã lưu và lịch sử sẽ bị xóa vĩnh viễn.</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive">Xóa tài khoản</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Bạn có chắc chắn muốn xóa tài khoản?</DialogTitle>
                  <DialogDescription>
                    Hành động này không thể hoàn tác. Toàn bộ dữ liệu của bạn sẽ bị xóa vĩnh viễn khỏi máy chủ của chúng tôi.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => {}}>Hủy bỏ</Button>
                  <Button variant="destructive" onClick={handleDeleteAccount} disabled={isDeleting}>
                    {isDeleting ? "Đang xóa..." : "Xác nhận xóa vĩnh viễn"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
