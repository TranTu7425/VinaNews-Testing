'use client';

import { useState } from "react";
import Link from "next/link";
import { Trash2, Bookmark, Calendar, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { decodeHTMLEntities } from "@/lib/utils";

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  imageUrl: string | null;
  createdAt: Date;
  category: {
    name: string;
  };
}

interface SavedArticlesListProps {
  initialArticles: {
    id: string;
    article: Article;
  }[];
}

export default function SavedArticlesList({ initialArticles }: SavedArticlesListProps) {
  const [items, setItems] = useState(initialArticles);

  const handleRemove = async (articleId: string, savedId: string) => {
    try {
      const res = await fetch(`/api/articles/${articleId}/save`, {
        method: "POST",
      });
      const data = await res.json();

      if (data.saved === false) {
        setItems(items.filter((item) => item.id !== savedId));
        toast.success("Đã xóa khỏi danh sách lưu");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi xóa");
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Bookmark size={40} className="text-gray-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Chưa có bài viết nào được lưu</h3>
        <p className="text-gray-500 mb-8">
          Hãy lưu những bài viết hay để đọc lại sau này nhé.
        </p>
        <Link 
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-red-600 hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
        >
          Khám phá tin tức
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map(({ id: savedId, article }) => (
        <Link key={savedId} href={`/article/${article.slug}`} className="block bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
          <div className="flex flex-col md:flex-row">
            {/* Image */}
            <div className="md:w-1/4 relative h-40 md:h-auto overflow-hidden bg-gray-100">
              {article.imageUrl ? (
                <img 
                  src={article.imageUrl} 
                  alt={decodeHTMLEntities(article.title)}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
            </div>
            
            {/* Content */}
            <div className="p-6 flex-grow flex flex-col justify-between md:w-3/4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2 py-1 rounded">
                    {article.category.name}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    <Calendar size={12} />
                    {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-red-600 transition-colors line-clamp-2">
                  {decodeHTMLEntities(article.title)}
                </h3>
                
                <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                  {decodeHTMLEntities(article.excerpt)}
                </p>
              </div>
              
              <div className="flex justify-between items-center pt-4 border-t">
                <span className="text-xs font-bold text-gray-900 flex items-center gap-1 group-hover:text-red-600 transition-colors">
                  Đọc bài viết
                  <ChevronRight size={14} />
                </span>
                
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    handleRemove(article.id, savedId);
                  }}
                  className="text-xs font-bold text-gray-400 hover:text-red-600 transition-colors flex items-center gap-1"
                >
                  <Trash2 size={12} />
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
