"use client"

import { useState, useRef, useEffect } from "react"
import { MessageSquare, X, Send, Sparkles, Trash2, Bot, User as UserIcon, HelpCircle } from "lucide-react"
import { toast } from "sonner"
import { usePathname } from "next/navigation"

interface Message {
  role: "user" | "assistant"
  content: string
}

const SUGGESTED_QUESTIONS = [
  "Tin nóng hôm nay là gì?",
  "Thời sự trong nước có tin gì mới?",
  "Tin tức công nghệ nổi bật gần đây?",
  "Tình hình kinh doanh và kinh tế?"
]

const ARTICLE_SUGGESTED_QUESTIONS = [
  "Tóm tắt bài viết này giúp tôi?",
  "Bài viết này nói về nội dung gì?",
  "Có tin tức nào liên quan đến bài viết này không?",
  "Chủ đề chính của bài báo là gì?"
]

export default function AIChatbot() {
  const pathname = usePathname()
  const isArticlePage = pathname?.startsWith("/article/")
  const currentArticleSlug = isArticlePage ? pathname.split("/article/")[1] : null

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Xin chào! Tôi là Trợ lý AI của VinaNews. Bạn muốn hỏi đáp hoặc tìm kiếm thông tin về chủ đề tin tức nào hôm nay?"
    }
  ])
  const [input, setInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isTypingIndicator, setIsTypingIndicator] = useState(false)
  const [isUnread, setIsUnread] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTypingIndicator])

  // Mark unread if new message arrives while closed
  useEffect(() => {
    if (!isOpen && messages.length > 1) {
      setIsUnread(true)
    }
  }, [messages, isOpen])

  const handleOpen = () => {
    setIsOpen(true)
    setIsUnread(false)
  }

  const handleClearChat = () => {
    if (confirm("Bạn có chắc chắn muốn xóa lịch sử cuộc trò chuyện này?")) {
      setMessages([
        {
          role: "assistant",
          content: "Xin chào! Tôi là Trợ lý AI của VinaNews. Bạn muốn hỏi đáp hoặc tìm kiếm thông tin về chủ đề tin tức nào hôm nay?"
        }
      ])
      toast.success("Đã xóa lịch sử trò chuyện!")
    }
  }

  const handleSend = async (textToSend: string) => {
    const trimmedText = textToSend.trim()
    if (!trimmedText || isGenerating) return

    setInput("")
    setIsGenerating(true)
    setIsTypingIndicator(true)

    // Add user message
    const userMessage: Message = { role: "user", content: trimmedText }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          messages: updatedMessages,
          currentArticleSlug
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Gặp sự cố khi kết nối tới chatbot.")
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("Không thể khởi tạo luồng dữ liệu (ReadableStream).")
      }

      const decoder = new TextDecoder()
      let done = false
      let assistantReply = ""
      let buffer = ""

      // Turn off typing indicator as soon as stream connection is established
      setIsTypingIndicator(false)

      while (!done) {
        const { value, done: doneReading } = await reader.read()
        done = doneReading
        const chunkValue = decoder.decode(value, { stream: !done })

        // Process SSE lines
        const lines = (buffer + chunkValue).split("\n")
        buffer = lines.pop() || "" // Keep last unfinished chunk in buffer

        for (const line of lines) {
          const cleanedLine = line.trim()
          if (cleanedLine === "" || cleanedLine === "data: [DONE]") continue

          if (cleanedLine.startsWith("data: ")) {
            try {
              const parsed = JSON.parse(cleanedLine.substring(6))
              const content = parsed.choices?.[0]?.delta?.content || ""
              if (content) {
                assistantReply += content

                setMessages((prev) => {
                  const copy = [...prev]
                  const lastMessage = copy[copy.length - 1]
                  if (lastMessage && lastMessage.role === "assistant") {
                    // Update existing typing reply
                    return [
                      ...copy.slice(0, -1),
                      { role: "assistant", content: assistantReply },
                    ]
                  } else {
                    // Start new assistant reply
                    return [...copy, { role: "assistant", content: assistantReply }]
                  }
                })
              }
            } catch (err) {
              // Ignore partial JSON parse errors
            }
          }
        }
      }
    } catch (error: any) {
      console.error(error)
      setIsTypingIndicator(false)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `❌ **Lỗi**: ${
            error.message || "Không thể kết nối đến máy chủ AI local. Vui lòng kiểm tra xem LM Studio đã được bật chưa."
          }`
        }
      ])
      toast.error("Gửi tin nhắn thất bại.")
    } finally {
      setIsGenerating(false)
    }
  }

  // Safe Markdown parser rendering React elements with Red branding links and list markers
  const renderMessageContent = (text: string) => {
    if (!text) return null
    const lines = text.split("\n")
    return lines.map((line, lineIdx) => {
      const trimmed = line.trim()
      
      // Bullet point detection (- or *)
      let isBullet = false
      let bulletText = line
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        isBullet = true
        bulletText = trimmed.substring(2)
      }

      // Parse bold **text** and links [text](url)
      const parseTextSegments = (str: string) => {
        const parts = str.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\))/g)
        return parts.map((part, partIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={partIdx} className="font-extrabold text-gray-900">
                {part.slice(2, -2)}
              </strong>
            )
          }
          if (part.startsWith("[") && part.includes("](")) {
            const match = part.match(/\[(.*?)\]\((.*?)\)/)
            if (match) {
              const linkText = match[1]
              const linkUrl = match[2]
              return (
                <a
                  key={partIdx}
                  href={linkUrl}
                  className="inline-flex items-center gap-0.5 font-bold text-red-600 underline decoration-red-300 decoration-2 underline-offset-2 hover:text-rose-600 hover:decoration-rose-400 transition-colors"
                >
                  {linkText}
                </a>
              )
            }
          }
          return part
        })
      }

      const lineContent = parseTextSegments(bulletText)

      if (isBullet) {
        return (
          <div key={lineIdx} className="my-1.5 flex items-start gap-2.5 pl-2">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-red-500/80 shadow-sm shadow-red-200" />
            <span className="text-sm text-gray-700 leading-relaxed">{lineContent}</span>
          </div>
        )
      }

      return (
        <p key={lineIdx} className="my-1.5 text-sm text-gray-700 leading-relaxed min-h-[1.2em]">
          {lineContent}
        </p>
      )
    })
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Chat Bubble Button with Red Brand Gradient */}
      {!isOpen && (
        <button
          onClick={handleOpen}
          className="group relative flex size-14 items-center justify-center rounded-full bg-gradient-to-tr from-red-600 via-rose-600 to-orange-500 text-white shadow-xl shadow-red-500/20 transition-all duration-300 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          {isUnread && (
            <span className="absolute -right-0.5 -top-0.5 flex size-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex size-4 rounded-full bg-pink-500 text-[9px] font-bold text-white items-center justify-center">1</span>
            </span>
          )}
          <Bot className="size-6 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-105" />
          
          {/* Tooltip on hover */}
          <span className="absolute right-16 scale-0 bg-gray-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 origin-right">
            Hỏi đáp AI VinaNews
          </span>
        </button>
      )}

      {/* Main Chat Panel */}
      {isOpen && (
        <div className="flex h-[550px] w-96 max-w-[calc(100vw-2rem)] max-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-2xl border border-red-100/80 bg-white/95 shadow-2xl shadow-red-200/20 backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300">
          
          {/* Header with Red Brand Gradient */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-600 via-rose-600 to-orange-500 px-4 py-3.5 text-white shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="relative flex size-9 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                <Bot className="size-5 text-white animate-pulse" />
                <span className="absolute bottom-0 right-0 size-2 rounded-full border border-red-600 bg-emerald-400 animate-ping"></span>
                <span className="absolute bottom-0 right-0 size-2 rounded-full border border-red-600 bg-emerald-400"></span>
              </div>
              <div>
                <h4 className="text-sm font-extrabold tracking-wide flex items-center gap-1">
                  Trợ lý VinaNews AI
                  <Sparkles className="size-3 text-orange-200 animate-pulse" />
                </h4>
                <p className="text-[10px] text-red-100 font-medium flex items-center gap-1">
                  Online · Kết nối Local LLM
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleClearChat}
                title="Xóa lịch sử chat"
                className="flex size-7 items-center justify-center rounded-lg hover:bg-white/10 active:scale-95 transition-all text-white/80 hover:text-white"
              >
                <Trash2 className="size-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Đóng"
                className="flex size-7 items-center justify-center rounded-lg hover:bg-white/10 active:scale-95 transition-all text-white/80 hover:text-white"
              >
                <X className="size-4.5" />
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div 
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin scrollbar-thumb-red-100"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-[85%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                }`}
              >
                {/* Avatar Icon */}
                <div
                  className={`flex size-8 shrink-0 select-none items-center justify-center rounded-xl border text-sm font-bold shadow-sm ${
                    msg.role === "user"
                      ? "bg-red-50 border-red-100 text-red-600"
                      : "bg-gradient-to-br from-red-500 to-rose-500 border-red-400 text-white"
                  }`}
                >
                  {msg.role === "user" ? <UserIcon className="size-4" /> : <Bot className="size-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`rounded-2xl px-4 py-2.5 shadow-sm text-sm ${
                    msg.role === "user"
                      ? "bg-red-600 text-white rounded-tr-none shadow-red-100/30"
                      : "bg-gray-50/80 border border-gray-100 text-gray-800 rounded-tl-none shadow-gray-100/50"
                  }`}
                >
                  {msg.role === "user" ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  ) : (
                    <div>{renderMessageContent(msg.content)}</div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTypingIndicator && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-500 text-white shadow-sm">
                  <Bot className="size-4" />
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-none bg-gray-50 border border-gray-100 px-4 py-3.5 shadow-sm shadow-gray-100/50">
                  <span className="size-2 animate-bounce rounded-full bg-red-400 [animation-delay:-0.3s]"></span>
                  <span className="size-2 animate-bounce rounded-full bg-rose-400 [animation-delay:-0.15s]"></span>
                  <span className="size-2 animate-bounce rounded-full bg-orange-400"></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions area */}
          {messages.length === 1 && !isGenerating && (
            <div className="px-4 py-2 bg-red-50/20 border-t border-red-100/30">
              <p className="text-[11px] font-bold text-red-500/70 uppercase tracking-wider mb-2 flex items-center gap-1">
                <HelpCircle className="size-3" /> Gợi ý câu hỏi nhanh:
              </p>
              <div className="flex flex-wrap gap-2">
                {(isArticlePage ? ARTICLE_SUGGESTED_QUESTIONS : SUGGESTED_QUESTIONS).map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    className="text-left text-xs bg-white hover:bg-red-50 text-gray-700 hover:text-red-700 border border-red-100 px-3 py-1.5 rounded-xl transition-all duration-200 shadow-sm active:scale-95"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer Input Area */}
          <div className="border-t border-gray-100 p-3 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend(input)
              }}
              className="flex items-center gap-2 rounded-xl border border-gray-200/80 bg-gray-50/50 px-3 py-1.5 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition-all duration-200"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isGenerating ? "AI đang trả lời..." : "Hỏi VinaNews AI..."}
                disabled={isGenerating}
                className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isGenerating}
                className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-tr from-red-600 to-rose-600 text-white shadow-md transition-all duration-200 hover:opacity-90 active:scale-95 disabled:pointer-events-none disabled:opacity-45"
              >
                <Send className="size-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
