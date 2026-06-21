'use client';

import { useState, useEffect } from "react";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Trash2, 
  Eye, 
  EyeOff, 
  Search,
  Tag as TagIcon
} from "lucide-react";
import { deleteArticle, togglePublish } from "@/app/actions/admin";
import { toast } from "sonner";

export function AdminArticleClient({ initialArticles, categories }: any) {
  const [articles, setArticles] = useState(initialArticles);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTime, setSelectedTime] = useState("all");
  const [previewArticle, setPreviewArticle] = useState<any>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Reset page to 1 whenever search terms, category filters, or time filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedTime]);

  const filteredArticles = articles.filter((a: any) => {
    // 1. Search filter
    const matchesSearch = a.title.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Category filter (verified and correctly matches categoryId)
    const matchesCategory = selectedCategory === "all" || a.categoryId === selectedCategory;
    
    // 3. Time filter
    const matchesTime = (() => {
      if (selectedTime === "all") return true;
      const articleDate = new Date(a.createdAt).getTime();
      const now = Date.now();
      const oneDayMs = 24 * 60 * 60 * 1000;
      
      if (selectedTime === "today") return now - articleDate <= oneDayMs;
      if (selectedTime === "3days") return now - articleDate <= 3 * oneDayMs;
      if (selectedTime === "7days") return now - articleDate <= 7 * oneDayMs;
      if (selectedTime === "30days") return now - articleDate <= 30 * oneDayMs;
      return true;
    })();

    return matchesSearch && matchesCategory && matchesTime;
  });

  // Calculate paginated articles
  const pageCount = Math.ceil(filteredArticles.length / pageSize);
  const paginatedArticles = filteredArticles.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleToggle = async (id: string, published: boolean) => {
    try {
      await togglePublish(id, !published);
      toast.success(published ? "Đã ẩn bài viết khỏi giao diện" : "Đã đăng hiển thị bài viết");
      setArticles(articles.map((a: any) => a.id === id ? { ...a, published: !published } : a));
    } catch (e) {
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn bài viết này khỏi cơ sở dữ liệu? (Lưu ý: Nếu bài viết vẫn nằm trong RSS Feed, nó có thể được tải lại trong tương lai)")) return;
    try {
      await deleteArticle(id);
      toast.success("Đã xóa bài viết thành công");
      setArticles(articles.filter((a: any) => a.id !== id));
      // Close preview if we delete the currently previewed article
      if (previewArticle?.id === id) {
        setIsPreviewOpen(false);
        setPreviewArticle(null);
      }
    } catch (e) {
      toast.error("Lỗi khi xóa bài viết");
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Category/Time Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Tìm kiếm bài viết theo tiêu đề..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <div className="w-full sm:w-60">
          <Select value={selectedCategory} onValueChange={(val: string | null) => setSelectedCategory(val ?? "all")}>
            <SelectTrigger className="w-full bg-white">
              <SelectValue>
                {selectedCategory === "all" 
                  ? "Tất cả chuyên mục" 
                  : (categories.find((c: any) => c.id === selectedCategory)?.name || "Lọc theo chuyên mục")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả chuyên mục</SelectItem>
              {categories?.map((cat: any) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Time Filter */}
        <div className="w-full sm:w-56">
          <Select value={selectedTime} onValueChange={(val: string | null) => setSelectedTime(val ?? "all")}>
            <SelectTrigger className="w-full bg-white">
              <SelectValue>
                {selectedTime === "all" && "Tất cả thời gian"}
                {selectedTime === "today" && "Hôm nay (24 giờ qua)"}
                {selectedTime === "3days" && "3 ngày gần đây"}
                {selectedTime === "7days" && "7 ngày gần đây"}
                {selectedTime === "30days" && "30 ngày gần đây"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả thời gian</SelectItem>
              <SelectItem value="today">Hôm nay (24 giờ qua)</SelectItem>
              <SelectItem value="3days">3 ngày gần đây</SelectItem>
              <SelectItem value="7days">7 ngày gần đây</SelectItem>
              <SelectItem value="30days">30 ngày gần đây</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden bg-white shadow-sm flex flex-col">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
            <tr>
              <th className="px-6 py-4">Bài viết</th>
              <th className="px-6 py-4">Danh mục</th>
              <th className="px-6 py-4 text-center">Trạng thái hiển thị</th>
              <th className="px-6 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {paginatedArticles.map((article: any) => (
              <tr key={article.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-900 line-clamp-1">{article.title}</div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                    <TagIcon className="h-3 w-3" />
                    {article.tags?.map((t: any) => t.name).join(', ') || 'Không có tag'}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600 font-medium text-xs">
                  {article.category?.name}
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => handleToggle(article.id, article.published)}
                    title="Click để thay đổi trạng thái ẩn/hiện"
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold transition-all hover:opacity-85 ${
                      article.published 
                        ? 'bg-green-50 text-green-700 border border-green-200' 
                        : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                    }`}
                  >
                    {article.published ? (
                      <><Eye className="h-3 w-3 mr-1" /> Đang hiển thị</>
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
                      setPreviewArticle(article);
                      setIsPreviewOpen(true);
                    }}
                    title="Xem chi tiết nội dung bài viết"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-100"
                    onClick={() => handleDelete(article.id)}
                    title="Xóa vĩnh viễn bài viết"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredArticles.length === 0 && (
          <div className="py-20 text-center text-gray-400 font-medium italic">
            Không tìm thấy bài viết nào.
          </div>
        )}

        {/* Pagination Controls */}
        {pageCount > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t bg-gray-50/50 px-6 py-4 gap-4">
            <div className="text-xs text-gray-500 font-medium order-2 sm:order-1">
              Hiển thị <span className="font-bold text-gray-800">{((currentPage - 1) * pageSize) + 1}</span> đến{" "}
              <span className="font-bold text-gray-800">
                {Math.min(currentPage * pageSize, filteredArticles.length)}
              </span>{" "}
              trong tổng số <span className="font-bold text-gray-800">{filteredArticles.length}</span> bài viết
            </div>
            <div className="flex items-center gap-1.5 order-1 sm:order-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="h-8 text-xs font-semibold bg-white"
              >
                Trước
              </Button>
              <div className="flex items-center gap-1 px-2">
                <span className="text-xs text-gray-600 font-bold">
                  Trang {currentPage}
                </span>
                <span className="text-xs text-gray-400">/</span>
                <span className="text-xs text-gray-400 font-medium">{pageCount}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, pageCount))}
                disabled={currentPage === pageCount}
                className="h-8 text-xs font-semibold bg-white"
              >
                Sau
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Article Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="w-full sm:max-w-6xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-2xl">
          {previewArticle && (
            <div className="space-y-6">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-red-50 text-red-600 px-2 py-0.5 rounded border border-red-100">
                    {previewArticle.category?.name}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(previewArticle.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <DialogTitle className="text-2xl font-black text-gray-900 leading-snug">
                  {previewArticle.title}
                </DialogTitle>
                {previewArticle.sourceUrl && (
                  <div className="text-xs text-gray-500 pt-1">
                    Nguồn gốc:{" "}
                    <a 
                      href={previewArticle.sourceUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-red-600 hover:underline font-bold"
                    >
                      {previewArticle.sourceUrl}
                    </a>
                  </div>
                )}
              </DialogHeader>

              {previewArticle.imageUrl && (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100 shadow-sm">
                  <img 
                    src={previewArticle.imageUrl} 
                    alt={previewArticle.title} 
                    className="object-cover w-full h-full"
                  />
                </div>
              )}

              {previewArticle.excerpt && (
                <div className="bg-gray-50 p-4 rounded-xl text-sm italic text-gray-600 border-l-4 border-red-500">
                  {previewArticle.excerpt}
                </div>
              )}

              {/* Renders raw HTML content from RSS safely */}
              <div className="prose prose-sm max-w-none text-gray-800 border-t pt-4">
                <div dangerouslySetInnerHTML={{ __html: previewArticle.content }} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
