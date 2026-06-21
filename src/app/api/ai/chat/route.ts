import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const { messages, currentArticleSlug } = await req.json()

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Tin nhắn hội thoại không hợp lệ" },
        { status: 400 }
      )
    }

    const lastMessage = messages[messages.length - 1]?.content || ""

    // Fetch current article if slug is provided
    let currentArticle = null
    if (currentArticleSlug) {
      currentArticle = await prisma.article.findUnique({
        where: { slug: currentArticleSlug, published: true },
        select: { id: true, title: true, excerpt: true, content: true, slug: true, createdAt: true, categoryId: true }
      })
    }

    // Clean up query to extract potential keywords for DB search (RAG)
    const stopWords = new Set([
      "bạn", "tôi", "cho", "của", "với", "những", "được", "trong", "như", "này", 
      "cũng", "đến", "hiện", "ngày", "đang", "làm", "nào", "đâu", "cái", "thế", 
      "báo", "tin", "tức", "hỏi", "đáp", "nhé", "về", "giúp", "muốn", "cho", "hãy"
    ])
    
    const keywords = lastMessage
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
      .split(/\s+/)
      .filter((w: string) => w.length > 2 && !stopWords.has(w))

    // Query relevant articles from Prisma
    let relatedArticles: any[] = []
    
    // If we have a current article, fetch up to 3 related articles from the same category (excluding current article)
    if (currentArticle) {
      relatedArticles = await prisma.article.findMany({
        where: {
          categoryId: currentArticle.categoryId,
          id: { not: currentArticle.id },
          published: true
        },
        take: 3,
        orderBy: { createdAt: 'desc' },
        select: { title: true, excerpt: true, content: true, slug: true, createdAt: true }
      })
    } else if (keywords.length > 0) {
      const searchConditions = keywords.map((kw: string) => ({
        OR: [
          { title: { contains: kw, mode: 'insensitive' as const } },
          { excerpt: { contains: kw, mode: 'insensitive' as const } },
        ]
      }))

      relatedArticles = await prisma.article.findMany({
        where: {
          published: true,
          OR: [
            { title: { contains: lastMessage, mode: 'insensitive' } },
            { excerpt: { contains: lastMessage, mode: 'insensitive' } },
            ...searchConditions
          ]
        },
        take: 4,
        orderBy: { createdAt: 'desc' },
        select: { title: true, excerpt: true, content: true, slug: true, createdAt: true }
      })
    }

    // Fallback: If no articles matched and we don't have a current article, fetch top 5 latest articles
    if (relatedArticles.length === 0 && !currentArticle) {
      relatedArticles = await prisma.article.findMany({
        where: { published: true },
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { title: true, excerpt: true, content: true, slug: true, createdAt: true }
      })
    }

    // Format context block for the system prompt
    let context = ""
    
    if (currentArticle) {
      const cleanCurrentContent = currentArticle.content
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
      const fullText = cleanCurrentContent.slice(0, 6000)

      context += `[BÀI VIẾT ĐỘC GIẢ ĐANG ĐỌC TRÊN GIAO DIỆN HÌNH]:
- Tiêu đề: ${currentArticle.title}
- Ngày đăng: ${currentArticle.createdAt.toLocaleDateString('vi-VN')}
- Nội dung chi tiết: ${fullText}
- Đường dẫn: /article/${currentArticle.slug}
\n`
    }

    if (relatedArticles.length > 0) {
      context += `[CÁC TIN TỨC LIÊN QUAN KHÁC]:\n`
      relatedArticles.forEach((art, idx) => {
        const cleanContent = art.content
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
        const fullText = cleanContent.slice(0, 4000)

        context += `[Tin liên quan ${idx + 1}]:
- Tiêu đề: ${art.title}
- Ngày đăng: ${art.createdAt.toLocaleDateString('vi-VN')}
- Nội dung chi tiết: ${fullText}
- Đường dẫn: /article/${art.slug}
\n`
      })
    }

    const apiUrl = process.env.LM_STUDIO_API_URL || "http://localhost:1234/v1"
    const modelName = process.env.LM_STUDIO_MODEL || "google/gemma-4-e2b"

    const systemPrompt = `Bạn là VinaNews AI Assistant - Trợ lý trí tuệ nhân tạo chuyên nghiệp của trang báo điện tử VinaNews.
Nhiệm vụ của bạn là hỗ trợ độc giả giải đáp các câu hỏi, tổng hợp tin tức dựa trên ngữ cảnh được cung cấp.

Dưới đây là thông tin bài viết hiện tại độc giả đang xem và một số tin tức liên quan từ cơ sở dữ liệu VinaNews để bạn tham khảo làm ngữ cảnh trả lời:
${context}

HƯỚNG DẪN TRẢ LỜI:
1. Hãy trả lời bằng Tiếng Việt một cách khách quan, lịch sự, thân thiện và chính xác dựa vào ngữ cảnh tin tức trên.
2. Nếu người dùng đang xem một bài viết cụ thể (có thông tin trong mục [BÀI VIẾT ĐỘC GIẢ ĐANG ĐỌC TRÊN GIAO DIỆN HÌNH]), hãy ưu tiên trả lời tập trung vào nội dung bài báo này trước tiên. Sử dụng thông tin từ mục [CÁC TIN TỨC LIÊN QUAN KHÁC] để bổ trợ, đối chiếu hoặc gợi ý thêm.
3. Nếu thông tin liên quan đến các bài báo được cung cấp, hãy trích dẫn tiêu đề bài báo và đính kèm liên kết chi tiết dưới dạng markdown chuẩn: [Tiêu đề bài viết](/article/slug-bai-viet). Tuyệt đối KHÔNG tự bịa ra đường dẫn nếu bài báo không nằm trong danh sách ngữ cảnh.
4. Nếu câu hỏi ngoài phạm vi tin tức được cung cấp, bạn hãy trả lời bằng kiến thức chung của mình một cách khéo léo, nhưng hãy gợi ý độc giả truy cập trang chủ VinaNews để cập nhật tin tức chính thống.
5. Trình bày nội dung đẹp mắt bằng Markdown (sử dụng gạch đầu dòng, in đậm các thông tin quan trọng) và giữ độ dài vừa phải (2-3 đoạn ngắn).`

    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        temperature: 0.7,
        stream: true,
      }),
      signal: AbortSignal.timeout(60000), // 60s timeout
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("LM Studio chat API stream error:", errorText)
      return NextResponse.json(
        { error: `LM Studio trả về lỗi: ${response.status}` },
        { status: 502 }
      )
    }

    // Proxy the response stream directly to the client
    return new NextResponse(response.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    })
  } catch (error: any) {
    console.error("Error in AI Chat API:", error)
    const isTimeout = error.name === "TimeoutError" || error.message?.includes("timeout")
    return NextResponse.json(
      { 
        error: isTimeout 
          ? "Yêu cầu phản hồi quá thời gian chờ (timeout). Vui lòng thử lại." 
          : "Không thể kết nối đến máy chủ AI local. Hãy đảm bảo LM Studio đang chạy." 
      },
      { status: 500 }
    )
  }
}
