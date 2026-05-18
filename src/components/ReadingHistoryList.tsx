'use client';

import { useState } from "react";
import Link from "next/link";
import { History, Calendar, ChevronRight, Clock } from "lucide-react";
import { decodeHTMLEntities } from "@/lib/utils";

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  imageUrl: string | null;
  category: {
    name: string;
  };
}

interface ReadingHistoryListProps {
  initialHistory: {
    id: string;
    readAt: Date;
    article: Article;
  }[];
}

export default function ReadingHistoryList({ initialHistory }: ReadingHistoryListProps) {
  const [history, setHistory] = useState(initialHistory);

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <History size={40} className="text-gray-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Lịch sử đọc trống</h3>
        <p className="text-gray-500 mb-8">
          Bạn chưa đọc bài viết nào. Hãy bắt đầu khám phá tin tức ngay nhé!
        </p>
        <Link 
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-red-600 hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
        >
          Xem tin mới nhất
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {history.map(({ id: historyId, readAt, article }) => (
        <div key={historyId} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
          <div className="flex flex-col md:flex-row">
            {article.imageUrl && (
              <div className="md:w-1/4 relative h-40 md:h-auto overflow-hidden">
                <img 
                  src={article.imageUrl} 
                  alt={decodeHTMLEntities(article.title)}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            )}
            <div className="p-6 flex-grow flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2 py-1 rounded">
                    {article.category.name}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    <Clock size={12} />
                    Đã đọc: {new Date(readAt).toLocaleString('vi-VN')}
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-red-600 transition-colors line-clamp-2">
                  <Link href={`/article/${article.slug}`}>
                    {decodeHTMLEntities(article.title)}
                  </Link>
                </h3>
                
                <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                  {decodeHTMLEntities(article.excerpt)}
                </p>
              </div>
              
              <Link 
                href={`/article/${article.slug}`}
                className="text-sm font-bold text-gray-900 flex items-center gap-1 hover:text-red-600 transition-colors"
              >
                Đọc lại bài viết
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
