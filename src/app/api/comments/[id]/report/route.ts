import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: commentId } = await params;
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để thực hiện báo cáo" }, { status: 401 });
  }

  try {
    const { reason, details } = await req.json();

    if (!reason || reason.trim() === "") {
      return NextResponse.json({ error: "Lý do báo cáo là bắt buộc" }, { status: 400 });
    }

    // 1. Check if the comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, reports: true },
    });

    if (!comment) {
      return NextResponse.json({ error: "Bình luận không tồn tại" }, { status: 404 });
    }

    // Check if the user is reporting their own comment
    if (comment.userId === userId) {
      return NextResponse.json(
        { error: "Bạn không thể tự báo cáo bình luận của chính mình." },
        { status: 400 }
      );
    }

    // 2. Parse existing reports list
    let reportsList: Array<{ userId: string; reason: string; details: string; createdAt: string }> = [];
    if (comment.reports) {
      try {
        reportsList = JSON.parse(comment.reports);
      } catch (e) {
        console.error("Error parsing comment reports:", e);
      }
    }

    // 3. Check for duplicate reports by the same user
    const hasAlreadyReported = reportsList.some((report) => report.userId === userId);
    if (hasAlreadyReported) {
      return NextResponse.json(
        { error: "Bạn đã gửi báo cáo cho bình luận này rồi." },
        { status: 400 }
      );
    }

    // 4. Append new report
    reportsList.push({
      userId,
      reason: reason.trim(),
      details: (details || "").trim(),
      createdAt: new Date().toISOString(),
    });

    // 5. Update the comment with the new reports list
    await prisma.comment.update({
      where: { id: commentId },
      data: {
        reports: JSON.stringify(reportsList),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Report comment error:", error);
    return NextResponse.json({ error: "Gặp lỗi khi gửi báo cáo bình luận" }, { status: 500 });
  }
}
