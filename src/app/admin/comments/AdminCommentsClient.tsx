'use client';

import { useState } from "react";
import { dismissCommentReports, deleteCommentAdmin } from "@/app/actions/admin";
import { toast } from "sonner";
import { ShieldAlert, Trash2, CheckCircle, ExternalLink, Calendar, User, Eye } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function AdminCommentsClient({ initialComments }: { initialComments: any[] }) {
  const [comments, setComments] = useState(initialComments);
  const [selectedReports, setSelectedReports] = useState<any[] | null>(null);
  const [isReportsModalOpen, setIsReportsModalOpen] = useState(false);

  const handleDismiss = async (commentId: string) => {
    try {
      const res = await dismissCommentReports(commentId);
      if (res.success) {
        setComments(comments.filter((c) => c.id !== commentId));
        toast.success("Đã bỏ qua báo cáo vi phạm.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Không thể bỏ qua báo cáo bình luận.");
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa bình luận này vĩnh viễn không? Hành động này không thể hoàn tác.")) {
      return;
    }

    try {
      const res = await deleteCommentAdmin(commentId);
      if (res.success) {
        setComments(comments.filter((c) => c.id !== commentId));
        toast.success("Đã xóa bình luận vi phạm thành công.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Không thể xóa bình luận.");
    }
  };

  return (
    <div className="space-y-6">
      {comments.length > 0 ? (
        <div className="border rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs border-b">
              <tr>
                <th className="px-6 py-4 font-bold">Người bình luận</th>
                <th className="px-6 py-4 font-bold">Nội dung bình luận</th>
                <th className="px-6 py-4 font-bold">Bài viết gốc</th>
                <th className="px-6 py-4 font-bold text-center">Báo cáo</th>
                <th className="px-6 py-4 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {comments.map((comment) => (
                <tr key={comment.id} className="hover:bg-gray-50/50 transition-colors">
                  {/* Reporter details */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {comment.user.image ? (
                        <img src={comment.user.image} alt={comment.user.name} className="h-8 w-8 rounded-full object-cover" />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
                          {comment.user.name?.substring(0, 2).toUpperCase() || "VN"}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-gray-900">{comment.user.name}</div>
                        <div className="text-[10px] text-gray-400 font-medium truncate max-w-[150px]">{comment.user.email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Comment content */}
                  <td className="px-6 py-4">
                    <div className="text-gray-700 line-clamp-2 max-w-xs md:max-w-sm whitespace-pre-wrap font-medium">
                      {comment.content}
                    </div>
                    <div className="text-[10px] text-gray-400 font-semibold mt-1 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(comment.createdAt).toLocaleString("vi-VN")}
                    </div>
                  </td>

                  {/* Article reference */}
                  <td className="px-6 py-4">
                    <Link
                      href={`/article/${comment.article.slug}`}
                      target="_blank"
                      className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 max-w-[180px] line-clamp-1 transition-colors hover:underline"
                    >
                      {comment.article.title}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </Link>
                  </td>

                  {/* Reports count and viewer */}
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => {
                        setSelectedReports(comment.reportsList);
                        setIsReportsModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {comment.reportsList.length} báo cáo
                    </button>
                  </td>

                  {/* Action buttons */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleDismiss(comment.id)}
                        title="Bỏ qua báo cáo"
                        className="inline-flex items-center justify-center p-2 rounded-lg text-green-600 hover:bg-green-50 hover:text-green-700 transition-colors border border-transparent hover:border-green-200 cursor-pointer"
                      >
                        <CheckCircle className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(comment.id)}
                        title="Xóa bình luận vi phạm"
                        className="inline-flex items-center justify-center p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors border border-transparent hover:border-red-200 cursor-pointer"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-6 border border-green-100">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Hộp thư báo cáo sạch sẽ</h3>
          <p className="text-gray-500 text-sm max-w-sm">
            Tuyệt vời! Hiện tại không có bình luận nào bị báo cáo vi phạm nội dung trên hệ thống VinaNews.
          </p>
        </div>
      )}

      {/* Reports detail modal */}
      <Dialog open={isReportsModalOpen} onOpenChange={setIsReportsModalOpen}>
        <DialogContent className="max-w-lg bg-white rounded-2xl shadow-xl border border-gray-100">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <ShieldAlert className="text-amber-600" />
              Chi tiết báo cáo vi phạm
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 mt-4">
            {selectedReports?.map((report, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-bold text-gray-800">{report.user.name}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-gray-400">
                    {new Date(report.createdAt).toLocaleString("vi-VN")}
                  </span>
                </div>
                
                <div className="flex gap-2 items-center">
                  <span className="text-xs font-black px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-tighter">
                    {report.reason}
                  </span>
                </div>

                {report.details && (
                  <div className="text-xs text-gray-600 bg-white p-3 rounded-lg border border-gray-100 mt-2 font-medium italic">
                    "{report.details}"
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end mt-6">
            <Button onClick={() => setIsReportsModalOpen(false)} className="rounded-xl font-bold">
              Đóng
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
