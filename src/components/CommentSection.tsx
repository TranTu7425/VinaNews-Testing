'use client';

import { useState, useEffect, useCallback, memo } from "react";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { MessageSquare, Reply, Send, Smile, Flag } from "lucide-react";

const EMOJI_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "😠"];

interface User {
  id: string;
  name: string | null;
  image: string | null;
}

interface Reaction {
  emoji: string;
  count: number;
  userReacted: boolean;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: User;
  replies?: Comment[];
  reactions?: Record<string, Reaction>;
}

interface CommentSectionProps {
  articleId: string;
}

interface CommentItemProps {
  comment: Comment;
  isReply?: boolean;
  replyTo: string | null;
  replyContents: Record<string, string>;
  loading: boolean;
  onReplyToggle: (id: string) => void;
  onReplyContentChange: (id: string, content: string) => void;
  onReplySubmit: (id: string) => void;
  onReactionAdd: (commentId: string, emoji: string) => void;
  reportedCommentIds: Set<string>;
  onReport: (commentId: string, reason: string, details: string) => Promise<boolean>;
}

const CommentItem = memo(({
  comment,
  isReply = false,
  replyTo,
  replyContents,
  loading,
  onReplyToggle,
  onReplyContentChange,
  onReplySubmit,
  onReactionAdd,
  reportedCommentIds,
  onReport
}: CommentItemProps) => {
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id;
  const isOwnComment = currentUserId === comment.user.id;

  const replyContent = replyContents[comment.id] || "";
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const [customDetails, setCustomDetails] = useState("");

  const handleSendReport = async () => {
    if (!selectedReason) return;
    setReportLoading(true);
    try {
      const success = await onReport(comment.id, selectedReason, customDetails);
      if (success) {
        setShowReportModal(false);
        setSelectedReason("");
        setCustomDetails("");
      }
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className={`flex gap-4 ${isReply ? "mt-4 ml-12" : "mt-8"}`}>
      <Avatar className={isReply ? "h-8 w-8" : "h-10 w-10"}>
        <AvatarImage src={comment.user.image || ""} />
        <AvatarFallback>{comment.user.name?.substring(0, 2).toUpperCase() || "VN"}</AvatarFallback>
      </Avatar>
      <div className="flex-grow">
        <div className="bg-gray-50 p-4 rounded-2xl">
          <p className="text-sm font-bold text-gray-900 mb-1">{comment.user.name}</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
        </div>
        <div className="flex items-center gap-4 mt-2 ml-2">
          <span className="text-xs text-gray-400">
            {new Date(comment.createdAt).toLocaleString("vi-VN")}
          </span>
          <div className="relative">
            <button
              onClick={() => setShowReactionPicker(!showReactionPicker)}
              className="text-xs font-bold text-gray-500 hover:text-red-600 flex items-center gap-1"
            >
              <Smile size={12} />
              React
            </button>
            {showReactionPicker && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10 flex gap-1">
                {EMOJI_REACTIONS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => {
                      onReactionAdd(comment.id, emoji);
                      setShowReactionPicker(false);
                    }}
                    className="text-lg hover:scale-125 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => onReplyToggle(comment.id)}
            className="text-xs font-bold text-gray-500 hover:text-red-600 flex items-center gap-1"
          >
            <Reply size={12} />
            Trả lời
          </button>
          {!isOwnComment && (
            <button
              onClick={() => setShowReportModal(true)}
              className="text-xs font-bold text-gray-400 hover:text-red-600 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Flag size={12} />
              Báo cáo
            </button>
          )}
        </div>

        {comment.reactions && Object.entries(comment.reactions).length > 0 && (
          <div className="flex gap-2 mt-3 ml-2 flex-wrap">
            {Object.entries(comment.reactions).map(([emoji, reaction]) => (
              <button
                key={emoji}
                onClick={() => onReactionAdd(comment.id, emoji)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-colors ${
                  reaction.userReacted
                    ? "bg-red-100 text-red-600 border border-red-300"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-300"
                }`}
              >
                <span>{emoji}</span>
                <span className="font-semibold">{reaction.count}</span>
              </button>
            ))}
          </div>
        )}

        {replyTo === comment.id && (
          <div className="mt-4 ml-2 space-y-3">
            <Textarea
              placeholder="Viết câu trả lời..."
              value={replyContent}
              onChange={(e) => onReplyContentChange(comment.id, e.target.value)}
              className="min-h-[80px] rounded-xl"
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => onReplyToggle(comment.id)}>Hủy</Button>
              <Button size="sm" onClick={() => onReplySubmit(comment.id)} disabled={loading}>
                Gửi trả lời
              </Button>
            </div>
          </div>
        )}

        {showReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
              <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Flag size={18} className="text-red-600" />
                Báo cáo bình luận vi phạm
              </h3>
              
              <p className="text-xs text-gray-500 mb-4">
                Báo cáo này sẽ được ban quản trị xem xét. Bình luận này sẽ tạm thời bị ẩn khỏi giao diện của bạn.
              </p>

              <div className="space-y-2.5 mb-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Lý do báo cáo</p>
                {[
                  "Spam / Quảng cáo rác",
                  "Ngôn từ thù hằn / Kỳ thị",
                  "Quấy rối / Xúc phạm cá nhân",
                  "Nội dung thô tục / Nhạy cảm",
                  "Lý do khác"
                ].map((reason) => (
                  <label key={reason} className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors text-sm text-gray-700 font-medium">
                    <input 
                      type="radio" 
                      name={`report-reason-${comment.id}`}
                      value={reason}
                      checked={selectedReason === reason}
                      onChange={() => setSelectedReason(reason)}
                      className="text-red-600 focus:ring-red-500 cursor-pointer"
                    />
                    {reason}
                  </label>
                ))}
              </div>

              <div className="space-y-2 mb-6">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Ý kiến chi tiết khác (tùy chọn)</label>
                <textarea
                  placeholder="Nhập thêm chi tiết..."
                  value={customDetails}
                  onChange={(e) => setCustomDetails(e.target.value)}
                  className="w-full min-h-[80px] text-sm rounded-xl border border-gray-200 p-3 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowReportModal(false);
                    setSelectedReason("");
                    setCustomDetails("");
                  }}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={handleSendReport}
                  disabled={!selectedReason || reportLoading}
                  className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-red-200 cursor-pointer"
                >
                  {reportLoading ? "Đang gửi..." : "Gửi báo cáo"}
                </button>
              </div>
            </div>
          </div>
        )}

        {comment.replies && comment.replies
          .filter(reply => !reportedCommentIds.has(reply.id))
          .map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              isReply
              replyTo={replyTo}
              replyContents={replyContents}
              loading={loading}
              onReplyToggle={onReplyToggle}
              onReplyContentChange={onReplyContentChange}
              onReplySubmit={onReplySubmit}
              onReactionAdd={onReactionAdd}
              reportedCommentIds={reportedCommentIds}
              onReport={onReport}
            />
          ))}
      </div>
    </div>
  );
});

export default function CommentSection({ articleId }: CommentSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContents, setReplyContents] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [reportedCommentIds, setReportedCommentIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchComments();
  }, [articleId]);

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/articles/${articleId}/comments`);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        setComments(data);
      }
    } catch (error) {
      console.error("Fetch comments error:", error);
      toast.error("Không thể tải bình luận");
    } finally {
      setFetching(false);
    }
  }, [articleId]);

  const handleSubmitComment = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      toast.error("Vui lòng đăng nhập để bình luận");
      return;
    }
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/articles/${articleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });
      
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Không thể đăng bình luận");
        return;
      }

      if (data.id) {
        setComments([data, ...comments]);
        setNewComment("");
        toast.success("Đã đăng bình luận");
      }
    } catch (error) {
      console.error("Post comment error:", error);
      toast.error("Không thể đăng bình luận");
    } finally {
      setLoading(false);
    }
  }, [articleId, comments, session, newComment]);

  const handleSubmitReply = useCallback(async (parentId: string) => {
    if (!session) {
      toast.error("Vui lòng đăng nhập để trả lời");
      return;
    }
    const content = replyContents[parentId] || "";
    if (!content.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/articles/${articleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, parentId }),
      });
      
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Không thể gửi trả lời");
        return;
      }

      if (data.id) {
        // Recursive function để update nested replies
        const updateCommentTree = (commentList: Comment[]): Comment[] => {
          return commentList.map(c => {
            if (c.id === parentId) {
              return { ...c, replies: [...(c.replies || []), data] };
            }
            if (c.replies && c.replies.length > 0) {
              return { ...c, replies: updateCommentTree(c.replies) };
            }
            return c;
          });
        };

        setComments(updateCommentTree(comments));
        setReplyTo(null);
        setReplyContents(prev => {
          const newContents = { ...prev };
          delete newContents[parentId];
          return newContents;
        });
        toast.success("Đã gửi trả lời");
      }
    } catch (error) {
      console.error("Post reply error:", error);
      toast.error("Không thể gửi trả lời");
    } finally {
      setLoading(false);
    }
  }, [articleId, comments, session, replyContents]);

  const handleReplyToggle = useCallback((commentId: string) => {
    setReplyTo(replyTo === commentId ? null : commentId);
  }, [replyTo]);

  const handleReplyContentChange = useCallback((commentId: string, content: string) => {
    setReplyContents(prev => ({
      ...prev,
      [commentId]: content
    }));
  }, []);

  const handleReactionAdd = useCallback(async (commentId: string, emoji: string) => {
    if (!session) {
      toast.error("Vui lòng đăng nhập để thả react");
      return;
    }

    try {
      const res = await fetch(`/api/articles/${articleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId, emoji }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      // Recursive function để update reactions trong comment tree
      const updateCommentReactions = (commentList: Comment[]): Comment[] => {
        return commentList.map(c => {
          if (c.id === commentId) {
            return { ...c, reactions: data.reactions };
          }
          if (c.replies && c.replies.length > 0) {
            return { ...c, replies: updateCommentReactions(c.replies) };
          }
          return c;
        });
      };

      setComments(updateCommentReactions(comments));
    } catch (error) {
      console.error("Add reaction error:", error);
      toast.error("Không thể thêm react");
    }
  }, [articleId, comments, session]);

  const handleReportComment = useCallback(async (commentId: string, reason: string, details: string) => {
    if (!session) {
      toast.error("Vui lòng đăng nhập để báo cáo bình luận");
      return false;
    }

    try {
      const res = await fetch(`/api/comments/${commentId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, details }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Không thể gửi báo cáo");
        return false;
      }

      toast.success("Cảm ơn bạn đã báo cáo. Chúng tôi đang xem xét báo cáo của bạn.");
      
      setReportedCommentIds(prev => {
        const next = new Set(prev);
        next.add(commentId);
        return next;
      });
      return true;
    } catch (error) {
      console.error("Report submit error:", error);
      toast.error("Gặp lỗi kết nối khi báo cáo bình luận");
      return false;
    }
  }, [session]);

  return (
    <section className="mt-12 border-t pt-12 pb-20">
      <h2 className="text-2xl font-black uppercase tracking-tighter mb-8 flex items-center gap-2">
        <MessageSquare className="text-red-600" />
        Bình luận ({comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0)})
      </h2>

      {session ? (
        <form onSubmit={handleSubmitComment} className="mb-10 space-y-4">
          <div className="flex gap-4">
            <Avatar className="h-10 w-10">
              <AvatarImage src={session.user?.image || ""} />
              <AvatarFallback>{session.user?.name?.substring(0, 2).toUpperCase() || "VN"}</AvatarFallback>
            </Avatar>
            <div className="flex-grow space-y-3">
              <Textarea
                placeholder="Chia sẻ ý kiến của bạn về bài viết này..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[100px] rounded-2xl focus:ring-red-500"
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={loading || !newComment.trim()} className="bg-red-600 hover:bg-red-700 rounded-full px-6">
                  <Send className="h-4 w-4 mr-2" />
                  Đăng bình luận
                </Button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-gray-50 p-8 rounded-2xl text-center mb-10 border border-dashed border-gray-300">
          <p className="text-gray-600 mb-4">Vui lòng đăng nhập để tham gia bình luận.</p>
          <Button variant="outline" className="rounded-full px-8 border-red-200 text-red-600 hover:bg-red-50">
            Đăng nhập ngay
          </Button>
        </div>
      )}

      {fetching ? (
        <div className="space-y-6">
          {[1, 2].map(i => (
            <div key={i} className="flex gap-4 animate-pulse">
              <div className="h-10 w-10 bg-gray-200 rounded-full" />
              <div className="flex-grow space-y-2">
                <div className="h-4 w-32 bg-gray-200 rounded" />
                <div className="h-16 w-full bg-gray-100 rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {comments.length > 0 ? (
            comments
              .filter(comment => !reportedCommentIds.has(comment.id))
              .map(comment => (
                <CommentItem 
                  key={comment.id} 
                  comment={comment}
                  replyTo={replyTo}
                  replyContents={replyContents}
                  loading={loading}
                  onReplyToggle={handleReplyToggle}
                  onReplyContentChange={handleReplyContentChange}
                  onReplySubmit={handleSubmitReply}
                  onReactionAdd={handleReactionAdd}
                  reportedCommentIds={reportedCommentIds}
                  onReport={handleReportComment}
                />
              ))
          ) : (
            <p className="text-center text-gray-400 py-10 italic">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
          )}
        </div>
      )}
    </section>
  );
}
