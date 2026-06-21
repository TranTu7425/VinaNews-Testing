import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// POST /api/articles/[id]/reactions - Add or remove a reaction
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { commentId, emoji } = await req.json();

    if (!commentId || !emoji) {
      return NextResponse.json(
        { error: "Missing commentId or emoji" },
        { status: 400 }
      );
    }

    // Check if comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, reactions: true },
    });

    if (!comment) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    // Parse reactions (stored as JSON string)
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

    // Update comment with new reactions
    await prisma.comment.update({
      where: { id: commentId },
      data: {
        reactions: Object.keys(reactions).length > 0 ? JSON.stringify(reactions) : null,
      },
    });

    // Format response
    const formattedReactions: Record<string, { emoji: string; count: number; userReacted: boolean }> = {};
    
    Object.entries(reactions).forEach(([emojiKey, data]: [string, any]) => {
      formattedReactions[emojiKey] = {
        emoji: emojiKey,
        count: data.users.length,
        userReacted: data.users.includes(userId),
      };
    });

    return NextResponse.json({ reactions: formattedReactions });
  } catch (error) {
    console.error("Add reaction error:", error);
    return NextResponse.json(
      { error: "Failed to add reaction" },
      { status: 500 }
    );
  }
}
