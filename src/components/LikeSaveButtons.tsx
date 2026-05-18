'use client';

import { useState, useEffect } from "react";
import { Heart, Bookmark, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useSession } from "next-auth/react";

interface LikeSaveButtonsProps {
  articleId: string;
  initialLiked: boolean;
  initialSaved: boolean;
  likesCount: number;
}

export default function LikeSaveButtons({
  articleId,
  initialLiked,
  initialSaved,
  likesCount: initialLikesCount,
}: LikeSaveButtonsProps) {
  const { data: session } = useSession();
  const [liked, setLiked] = useState(initialLiked);
  const [saved, setSaved] = useState(initialSaved);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    if (!session) {
      toast.error("Vui lòng đăng nhập để thích bài viết");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/articles/${articleId}/like`, {
        method: "POST",
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();

      if (data.error) {
        toast.error(data.error);
        return;
      }

      if (data.liked !== undefined) {
        setLiked(data.liked);
        setLikesCount((prev) => (data.liked ? prev + 1 : prev - 1));
        toast.success(data.liked ? "Đã thích bài viết" : "Đã bỏ thích");
      }
    } catch (error) {
      console.error("Like error:", error);
      toast.error("Có lỗi xảy ra khi thích bài viết");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!session) {
      toast.error("Vui lòng đăng nhập để lưu bài viết");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/articles/${articleId}/save`, {
        method: "POST",
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();

      if (data.error) {
        toast.error(data.error);
        return;
      }

      if (data.saved !== undefined) {
        setSaved(data.saved);
        toast.success(data.saved ? "Đã lưu bài viết" : "Đã bỏ lưu");
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Có lỗi xảy ra khi lưu bài viết");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Đã sao chép liên kết");
  };

  return (
    <div className="flex items-center gap-4 py-6 border-y my-8">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          disabled={loading}
          className={liked ? "text-red-600 hover:text-red-700 hover:bg-red-50" : "text-gray-500"}
        >
          <Heart className={`h-5 w-5 mr-1 ${liked ? "fill-current" : ""}`} />
          <span className="font-bold">{likesCount}</span>
        </Button>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleSave}
        disabled={loading}
        className={saved ? "text-blue-600 hover:text-blue-700 hover:bg-blue-50" : "text-gray-500"}
      >
        <Bookmark className={`h-5 w-5 mr-1 ${saved ? "fill-current" : ""}`} />
        <span className="font-bold">{saved ? "Đã lưu" : "Lưu tin"}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleShare}
        className="text-gray-500"
      >
        <Share2 className="h-5 w-5 mr-1" />
        <span className="font-bold">Chia sẻ</span>
      </Button>
    </div>
  );
}
