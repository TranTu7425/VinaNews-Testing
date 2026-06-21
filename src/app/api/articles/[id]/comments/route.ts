import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { createNotification } from "@/app/actions/notifications";
import { moderateComment } from "@/lib/moderation";

// Helper to recursively fetch nested replies with reactions
async function fetchCommentWithReplies(commentId: string, currentUserId?: string): Promise<any> {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  if (!comment) return null;

  // Filter out comments reported by the current user
  if (currentUserId && comment.reports) {
    try {
      const reports = JSON.parse(comment.reports);
      if (Array.isArray(reports) && reports.some((r: any) => r.userId === currentUserId)) {
        return null;
      }
    } catch (e) {
      console.error("Error parsing reports for comment:", comment.id, e);
    }
  }

  // Parse reactions if they exist
  const reactions = comment.reactions ? JSON.parse(comment.reactions) : null;
  const formattedReactions: Record<string, any> = {};
  
  if (reactions) {
    Object.entries(reactions).forEach(([emoji, data]: [string, any]) => {
      formattedReactions[emoji] = {
        emoji,
        count: data.users.length,
        userReacted: false, // Will be updated client-side based on session
      };
    });
  }

  // Fetch all nested replies recursively
  const replies = await prisma.comment.findMany({
    where: { parentId: commentId },
    orderBy: { createdAt: 'asc' },
  });

  const nestedReplies = await Promise.all(
    replies.map(reply => fetchCommentWithReplies(reply.id, currentUserId))
  );

  return {
    ...comment,
    reactions: Object.keys(formattedReactions).length > 0 ? formattedReactions : undefined,
    replies: nestedReplies.filter(Boolean),
  };
}

// GET /api/articles/[id]/comments - Fetch comments for an article
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions);
  const currentUserId = (session?.user as any)?.id;

  try {
    const topLevelComments = await prisma.comment.findMany({
      where: {
        articleId: id,
        parentId: null, // Get top-level comments only
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Fetch each comment with all nested replies recursively
    const comments = await Promise.all(
      topLevelComments.map(comment => fetchCommentWithReplies(comment.id, currentUserId))
    );

    return NextResponse.json(comments.filter(Boolean));
  } catch (error) {
    console.error("Fetch comments error:", error);
    return NextResponse.json({ error: "Failed to fetch comments" }, { status: 500 });
  }
}

// POST /api/articles/[id]/comments - Create a comment or reply
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { content, parentId, emoji, commentId } = body;

    // Handle reactions via POST with emoji and commentId
    if (emoji && commentId) {
      const comment = await prisma.comment.findUnique({
        where: { id: commentId },
        select: { id: true, reactions: true },
      });

      if (!comment) {
        return NextResponse.json({ error: "Comment not found" }, { status: 404 });
      }

      let reactions = comment.reactions ? JSON.parse(comment.reactions) : {};

      if (!reactions[emoji]) {
        reactions[emoji] = { users: [] };
      }

      const userIndex = reactions[emoji].users.indexOf(userId);

      if (userIndex > -1) {
        // Remove reaction
        reactions[emoji].users.splice(userIndex, 1);
        if (reactions[emoji].users.length === 0) {
          delete reactions[emoji];
        }
      } else {
        // Add reaction
        reactions[emoji].users.push(userId);
      }

      await prisma.comment.update({
        where: { id: commentId },
        data: {
          reactions: Object.keys(reactions).length > 0 ? JSON.stringify(reactions) : null,
        },
      });

      const formattedReactions: Record<string, { emoji: string; count: number; userReacted: boolean }> = {};
      
      Object.entries(reactions).forEach(([emojiKey, data]: [string, any]) => {
        formattedReactions[emojiKey] = {
          emoji: emojiKey,
          count: data.users.length,
          userReacted: data.users.includes(userId),
        };
      });

      return NextResponse.json({ reactions: formattedReactions });
    }

    // Handle regular comments
    if (!content || content.trim() === "") {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    // Moderate content
    const check = moderateComment(content);
    if (!check.approved) {
      return NextResponse.json(
        { error: `Bình luận không phù hợp: ${check.reason}` },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        articleId: id,
        userId,
        parentId: parentId || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        article: {
          select: {
            title: true,
            slug: true,
          }
        }
      },
    });

    // Notify parent comment owner if this is a reply
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { userId: true }
      });

      if (parentComment && parentComment.userId !== userId) {
        await createNotification(
          parentComment.userId,
          "COMMENT_REPLY",
          "Phản hồi bình luận mới",
          `${comment.user.name || 'Ai đó'} đã phản hồi bình luận của bạn trong bài " ${comment.article.title}"`,
          `/article/${comment.article.slug}`
        );
      }
    }

    return NextResponse.json(comment);
  } catch (error) {
    console.error("Create comment error:", error);
    return NextResponse.json({ error: "Failed to create comment" }, { status: 500 });
  }
}

