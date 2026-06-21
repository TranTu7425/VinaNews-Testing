'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Trash2, 
  Eye, 
  EyeOff, 
  Search,
  FolderOpen
} from "lucide-react";
import { deleteCategory, toggleCategoryPublish } from "@/app/actions/admin";
import { toast } from "sonner";

export function AdminCategoryClient({ initialCategories }: { initialCategories: any[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCategories = categories.filter((c: any) => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggle = async (id: string, published: boolean) => {
    try {
      await toggleCategoryPublish(id, !published);
      toast.success(published ? "Đã ẩn chuyên mục khỏi menu" : "Đã hiển thị chuyên mục trên menu");
      setCategories(categories.map((c: any) => c.id === id ? { ...c, published: !published } : c));
    } catch (e) {
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  const handleDelete = async (category: any) => {
    const articleCount = category._count?.articles || 0;
    if (articleCount > 0) {
      toast.error(`Không thể xóa danh mục "${category.name}" vì đang chứa ${articleCount} bài viết. Vui lòng chuyển hoặc xóa các bài viết trước.`);
      return;
    }

    if (!confirm(`Bạn có chắc chắn muốn xóa danh mục "${category.name}"?`)) return;

    try {
      await deleteCategory(category.id);
      toast.success("Đã xóa danh mục thành công");
      setCategories(categories.filter((c: any) => c.id !== category.id));
    } catch (e: any) {
      toast.error(e.message || "Lỗi khi xóa danh mục");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Tìm kiếm danh mục..." 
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
              <th className="px-6 py-4">Tên danh mục</th>
              <th className="px-6 py-4">Đường dẫn (Slug)</th>
              <th className="px-6 py-4 text-center">Số bài viết</th>
              <th className="px-6 py-4 text-center">Hiển thị trên Menu</th>
              <th className="px-6 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredCategories.map((category: any) => (
              <tr key={category.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-bold text-gray-900 flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-gray-400" />
                  {category.name}
                </td>
                <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                  {category.slug}
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                    {category._count?.articles || 0} bài viết
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => handleToggle(category.id, category.published)}
                    title="Click để ẩn/hiện chuyên mục trên thanh menu chính"
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold transition-all hover:opacity-85 ${
                      category.published 
                        ? 'bg-green-50 text-green-700 border border-green-200' 
                        : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                    }`}
                  >
                    {category.published ? (
                      <><Eye className="h-3 w-3 mr-1" /> Đang hiển thị</>
                    ) : (
                      <><EyeOff className="h-3 w-3 mr-1" /> Đang ẩn</>
                    )}
                  </button>
                </td>
                <td className="px-6 py-4 text-right">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-100"
                    onClick={() => handleDelete(category)}
                    title="Xóa danh mục"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredCategories.length === 0 && (
          <div className="py-20 text-center text-gray-400 font-medium italic">
            Không tìm thấy danh mục nào.
          </div>
        )}
      </div>
    </div>
  );
}
