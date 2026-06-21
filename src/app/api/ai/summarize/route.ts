import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { decodeHTMLEntities } from "@/lib/utils"

export async function POST(req: Request) {
  try {
    const { articleId } = await req.json()

    if (!articleId) {
      return NextResponse.json(
        { error: "Không tìm thấy ID bài viết" },
        { status: 400 }
      )
    }

    const article = await prisma.article.findUnique({
      where: { id: articleId },
    })

    if (!article) {
      return NextResponse.json(
        { error: "Bài viết không tồn tại" },
        { status: 404 }
      )
    }

    // Clean HTML tags and decode entities
    const cleanContent = decodeHTMLEntities(
      article.content.replace(/<[^>]*>/g, " ")
    )
      .replace(/\s+/g, " ")
      .trim()

    // Limit to about 8000 characters to prevent local LLM context overload
    const truncatedContent = cleanContent.slice(0, 8000)

    const apiUrl = process.env.LM_STUDIO_API_URL || "http://localhost:1234/v1"
    const modelName = process.env.LM_STUDIO_MODEL || "qwen2.5-7b-instruct"

    const prompt = `Bạn là trợ lý AI chuyên nghiệp của trang báo VinaNews. Hãy tóm tắt bài viết dưới đây bằng tiếng Việt một cách ngắn gọn, súc tích và mạch lạc dưới dạng một danh sách có từ 3 đến 5 gạch đầu dòng nổi bật nhất, mỗi ý là một câu hoàn chỉnh, đi thẳng vào nội dung chính. Không thêm lời mở đầu hay kết thúc, chỉ trả về các gạch đầu dòng.

Tiêu đề: ${article.title}
Nội dung bài viết: ${truncatedContent}`

    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          {
            role: "system",
            content: "Bạn là một trợ lý tóm tắt bài viết chuyên nghiệp, luôn đưa ra kết quả bằng tiếng Việt dưới dạng danh sách các gạch đầu dòng ngắn gọn.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 800,
      }),
      // Native fetch timeout signal
      signal: AbortSignal.timeout(60000), // 60 seconds timeout
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("LM Studio error response:", errorText)
      return NextResponse.json(
        { error: `LM Studio trả về lỗi: ${response.status}` },
        { status: 502 }
      )
    }

    const data = await response.json()
    const summary = data.choices?.[0]?.message?.content || ""

    if (!summary) {
      return NextResponse.json(
        { error: "LM Studio không trả về nội dung tóm tắt" },
        { status: 500 }
      )
    }

    return NextResponse.json({ summary })
  } catch (error: any) {
    console.error("Error in AI Summarize API:", error)
    const isTimeout = error.name === "TimeoutError" || error.message?.includes("timeout")
    return NextResponse.json(
      { 
        error: isTimeout 
          ? "Yêu cầu tóm tắt quá thời gian chờ (timeout). Vui lòng thử lại." 
          : "Không thể kết nối đến LM Studio. Vui lòng đảm bảo server local đang chạy ở cổng 1234." 
      },
      { status: 500 }
    )
  }
}
