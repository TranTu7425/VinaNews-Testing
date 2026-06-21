'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search,
  Lock,
  Unlock,
  Shield,
  User,
  MessageSquare,
  ShieldAlert
} from "lucide-react";
import { toggleUserLock, updateUserRole } from "@/app/actions/admin";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function AdminUserClient({ initialUsers, currentUserId }: { initialUsers: any[], currentUserId?: string }) {
  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredUsers = users.filter((u: any) => 
    (u.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
    (u.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  const handleToggleLock = async (user: any) => {
    const nextLocked = !user.isLocked;
    const actionText = nextLocked ? "khóa" : "mở khóa";

    if (user.id === currentUserId) {
      toast.error("Bạn không thể tự khóa tài khoản của chính mình.");
      return;
    }

    if (!confirm(`Bạn có chắc chắn muốn ${actionText} tài khoản của "${user.name || user.email}"?`)) {
      return;
    }

    try {
      await toggleUserLock(user.id, nextLocked);
      toast.success(`Đã ${actionText} tài khoản thành công.`);
      setUsers(users.map((u: any) => u.id === user.id ? { ...u, isLocked: nextLocked } : u));
    } catch (e: any) {
      toast.error(e.message || `Lỗi khi ${actionText} tài khoản.`);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string, userName: string) => {
    if (userId === currentUserId && newRole !== "ADMIN") {
      toast.error("Bạn không thể tự hạ quyền ADMIN của chính mình.");
      return;
    }

    try {
      await updateUserRole(userId, newRole);
      toast.success(`Đã cập nhật vai trò của "${userName}" thành ${newRole}.`);
      setUsers(users.map((u: any) => u.id === userId ? { ...u, role: newRole } : u));
    } catch (e: any) {
      toast.error(e.message || "Lỗi khi cập nhật vai trò.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Tìm kiếm người dùng theo tên hoặc email..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
            <tr>
              <th className="px-6 py-4">Người dùng</th>
              <th className="px-6 py-4">Vai trò (Quyền)</th>
              <th className="px-6 py-4 text-center">Hoạt động</th>
              <th className="px-6 py-4 text-center">Trạng thái</th>
              <th className="px-6 py-4 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredUsers.map((user: any) => {
              const isSelf = user.id === currentUserId;
              const isConfigAdmin = user.isConfigAdmin;
              const isDisabled = isSelf || isConfigAdmin;
              return (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-gray-100">
                        {user.image && <AvatarImage src={user.image} alt={user.name || user.email} />}
                        <AvatarFallback className="bg-red-50 text-red-600 font-bold uppercase">
                          {user.name?.[0] || user.email?.[0] || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="font-bold text-gray-900 flex items-center gap-1.5 flex-wrap">
                          {user.name || "Chưa thiết lập tên"}
                          {isSelf && (
                            <span className="text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-700 px-2 py-0.5 rounded-md">
                              Bạn
                            </span>
                          )}
                          {isConfigAdmin && (
                            <span className="text-[10px] font-black uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md" title="Admin định nghĩa trong file cấu hình .env">
                              Hệ thống (env)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 truncate mt-0.5">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-32">
                      <Select 
                        defaultValue={user.role} 
                        disabled={isDisabled}
                        onValueChange={(val) => handleRoleChange(user.id, val, user.name || user.email)}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USER">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                              <User className="h-3.5 w-3.5 text-gray-400" />
                              Đọc giả (USER)
                            </span>
                          </SelectItem>
                          <SelectItem value="ADMIN">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                              <Shield className="h-3.5 w-3.5 text-red-500" />
                              Quản trị (ADMIN)
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-50 border border-gray-100 text-gray-600">
                      <MessageSquare className="h-3.5 w-3.5 text-gray-400" />
                      {user._count?.comments || 0} bình luận
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      user.isLocked 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {user.isLocked ? (
                        <><ShieldAlert className="h-3 w-3 mr-1" /> Đã khóa</>
                      ) : (
                        <><Unlock className="h-3 w-3 mr-1" /> Hoạt động</>
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      disabled={isDisabled}
                      className={user.isLocked 
                        ? "text-green-600 border-green-200 hover:bg-green-50 hover:text-green-700" 
                        : "text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                      }
                      onClick={() => handleToggleLock(user)}
                      title={isDisabled ? "Không thể thay đổi Admin hệ thống" : (user.isLocked ? "Mở khóa tài khoản" : "Khóa tài khoản")}
                    >
                      {user.isLocked ? (
                        <>
                          <Unlock className="h-3.5 w-3.5 mr-1" />
                          Mở khóa
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 mr-1" />
                          Khóa
                        </>
                      )}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredUsers.length === 0 && (
          <div className="py-20 text-center text-gray-500">
            Không tìm thấy người dùng nào.
          </div>
        )}
      </div>
    </div>
  );
}
