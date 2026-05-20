'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Eye, 
  EyeOff, 
  Search,
  Tag as TagIcon
} from "lucide-react";
import { deleteArticle, togglePublish, upsertArticle } from "@/app/actions/admin";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export function AdminArticleClient({ initialArticles, categories }: any) {
  const [articles, setArticles] = useState(initialArticles);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [currentArticle, setCurrentArticle] = useState<any>(null);

  const filteredArticles = articles.filter((a: any) => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggle = async (id: string, published: boolean) => {
    try {
      await togglePublish(id, !published);
      toast.success(published ? "Đã ẩn bài viết" : "Đã đăng bài viết");
      setArticles(articles.map((a: any) => a.id === id ? { ...a, published: !published } : a));
    } catch (e) {
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa bài viết này?")) return;
    try {
      await deleteArticle(id);
      toast.success("Đã xóa bài viết");
      setArticles(articles.filter((a: any) => a.id !== id));
    } catch (e) {
      toast.error("Lỗi khi xóa bài viết");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await upsertArticle(formData);
      toast.success("Đã lưu bài viết");
      setIsEditing(false);
      window.location.reload(); // Refresh to get updated list
    } catch (e) {
      toast.error("Lỗi khi lưu bài viết");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Tìm kiếm tiêu đề..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <Dialog open={isEditing} onOpenChange={(open) => {
          setIsEditing(open);
          if (!open) setCurrentArticle(null);
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => setCurrentArticle(null)} className="bg-red-600 hover:bg-red-700">
              <Plus className="h-4 w-4 mr-2" />
              Viết bài mới
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{currentArticle ? "Chỉnh sửa bài viết" : "Thêm bài viết mới"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              {currentArticle && <input type="hidden" name="id" value={currentArticle.id} />}
              
              <div className="space-y-2">
                <Label htmlFor="title">Tiêu đề</Label>
                <Input id="title" name="title" defaultValue={currentArticle?.title} required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Danh mục</Label>
                  <Select name="categoryId" defaultValue={currentArticle?.categoryId || categories[0]?.id}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn danh mục" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c: any) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tags">Tags (cách nhau bởi dấu phẩy)</Label>
                  <Input 
                    id="tags" 
                    name="tags" 
                    defaultValue={currentArticle?.tags?.map((t: any) => t.name).join(', ')} 
                    placeholder="ví dụ: bóng đá, thể thao, v-league"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">URL Ảnh đại diện</Label>
                <Input id="imageUrl" name="imageUrl" defaultValue={currentArticle?.imageUrl} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">Tóm tắt</Label>
                <Textarea id="excerpt" name="excerpt" defaultValue={currentArticle?.excerpt} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Nội dung (HTML)</Label>
                <Textarea id="content" name="content" defaultValue={currentArticle?.content} className="h-64" required />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="published" 
                  name="published" 
                  defaultChecked={currentArticle?.published} 
                  className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-600"
                />
                <Label htmlFor="published">Công khai bài viết này</Label>
              </div>

              <DialogFooter>
                <Button type="submit" className="bg-red-600">Lưu bài viết</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
            <tr>
              <th className="px-6 py-4">Bài viết</th>
              <th className="px-6 py-4">Danh mục</th>
              <th className="px-6 py-4 text-center">Trạng thái</th>
              <th className="px-6 py-4 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredArticles.map((article: any) => (
              <tr key={article.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-900 line-clamp-1">{article.title}</div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                    <TagIcon className="h-3 w-3" />
                    {article.tags?.map((t: any) => t.name).join(', ') || 'Không có tag'}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600 font-medium">
                  {article.category?.name}
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => handleToggle(article.id, article.published)}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      article.published 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {article.published ? (
                      <><Eye className="h-3 w-3 mr-1" /> Đã đăng</>
                    ) : (
                      <><EyeOff className="h-3 w-3 mr-1" /> Đang ẩn</>
                    )}
                  </button>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      setCurrentArticle(article);
                      setIsEditing(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => handleDelete(article.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredArticles.length === 0 && (
          <div className="py-20 text-center text-gray-500">
            Không tìm thấy bài viết nào.
          </div>
        )}
      </div>
    </div>
  );
}
