'use client';

import { useRouter, useSearchParams } from "next/navigation";
import { Tag, Clock, RotateCcw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface SearchFiltersProps {
  categories: { id: string; name: string; slug: string }[];
  categorySlug: string;
  timeParam: string;
  query: string;
}

export default function SearchFilters({
  categories,
  categorySlug,
  timeParam,
  query,
}: SearchFiltersProps) {
  const router = useRouter();

  const handleFilterChange = (newCategory: string, newTime: string) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (newCategory && newCategory !== "all") params.set("category", newCategory);
    if (newTime && newTime !== "all") params.set("time", newTime);
    router.push(`/search?${params.toString()}`);
  };

  const handleClearFilters = () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    router.push(`/search?${params.toString()}`);
  };

  const hasActiveFilters = categorySlug || (timeParam && timeParam !== "all");

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Tag size={18} className="text-red-600" />
          Lọc theo chuyên mục
        </h3>
        <Select 
          value={categorySlug || "all"} 
          onValueChange={(val: string | null) => handleFilterChange(val ?? "all", timeParam)}
        >
          <SelectTrigger className={`w-full bg-white border transition-all hover:border-red-500 cursor-pointer ${categorySlug ? 'border-red-200 bg-red-50/10 text-red-600 font-bold' : 'border-gray-200'}`}>
            <SelectValue>
              {categorySlug 
                ? (categories.find(c => c.slug === categorySlug)?.name || "Tất cả chuyên mục")
                : "Tất cả chuyên mục"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-60 overflow-y-auto bg-white border border-gray-100 rounded-xl shadow-lg isolate z-50">
            <SelectItem value="all" className="cursor-pointer">Tất cả chuyên mục</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.slug} className="cursor-pointer">
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Time Filter */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Clock size={18} className="text-red-600" />
          Lọc theo thời gian
        </h3>
        <Select 
          value={timeParam || "all"} 
          onValueChange={(val: string | null) => handleFilterChange(categorySlug, val ?? "all")}
        >
          <SelectTrigger className={`w-full bg-white border transition-all hover:border-red-500 cursor-pointer ${timeParam && timeParam !== 'all' ? 'border-red-200 bg-red-50/10 text-red-600 font-bold' : 'border-gray-200'}`}>
            <SelectValue>
              {timeParam === "all" && "Tất cả thời gian"}
              {timeParam === "today" && "Hôm nay (24 giờ qua)"}
              {timeParam === "3days" && "3 ngày gần đây"}
              {timeParam === "7days" && "7 ngày gần đây"}
              {timeParam === "30days" && "30 ngày gần đây"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-white border border-gray-100 rounded-xl shadow-lg isolate z-50">
            <SelectItem value="all" className="cursor-pointer">Tất cả thời gian</SelectItem>
            <SelectItem value="today" className="cursor-pointer">Hôm nay (24 giờ qua)</SelectItem>
            <SelectItem value="3days" className="cursor-pointer">3 ngày gần đây</SelectItem>
            <SelectItem value="7days" className="cursor-pointer">7 ngày gần đây</SelectItem>
            <SelectItem value="30days" className="cursor-pointer">30 ngày gần đây</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <Button 
          variant="outline" 
          onClick={handleClearFilters}
          className="w-full border-dashed border-gray-300 hover:border-red-500 hover:text-red-600 rounded-xl py-5 text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw size={16} />
          Xóa bộ lọc
        </Button>
      )}
    </div>
  );
}
