import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import RelatedArticlesModalList from "@/components/RelatedArticlesModalList"
import { getServerSession } from "next-auth"
import { authOptions } from "@/auth"
import LikeSaveButtons from "@/components/LikeSaveButtons"
import CommentSection from "@/components/CommentSection"
import AISummary from "@/components/AISummary"
import { Calendar, User, Clock, ChevronRight } from "lucide-react"
import { decodeHTMLEntities } from "@/lib/utils"

interface ArticlePageProps {
  params: Promise<{
    slug: string
  }>
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const article = await prisma.article.findUnique({
    where: { slug },
    include: { 
      category: true,
      _count: {
        select: { likes: true }
      }
    }
  })

  if (!article) {
    notFound()
  }

  // Check if user liked/saved this article
  let isLiked = false
  let isSaved = false

  if (userId) {
    const [like, save] = await Promise.all([
      prisma.like.findUnique({
        where: { articleId_userId: { articleId: article.id, userId } }
      }),
      prisma.savedArticle.findUnique({
        where: { articleId_userId: { articleId: article.id, userId } }
      })
    ])
    isLiked = !!like
    isSaved = !!save
  }

  // Record reading history if logged in
  if (userId) {
    await prisma.readingHistory.upsert({
      where: {
        articleId_userId: {
          articleId: article.id,
          userId: userId,
        },
      },
      update: {
        readAt: new Date(),
      },
      create: {
        articleId: article.id,
        userId: userId,
      },
    });
  }

  // Fetch related articles
  const relatedArticles = await prisma.article.findMany({
    where: {
      categoryId: article.categoryId,
      id: { not: article.id }
    },
    take: 4,
    orderBy: { createdAt: 'desc' }
  })

  const relatedArticlesForModal = relatedArticles.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    imageUrl: item.imageUrl,
    excerpt: item.excerpt,
    content: item.content,
    sourceUrl: item.sourceUrl,
    createdAt: item.createdAt.toISOString(),
  }))

  return (
    <article className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6 uppercase tracking-wider font-bold">
        <Link href="/" className="hover:text-red-600">Trang chủ</Link>
        <ChevronRight size={12} />
        <Link href={`/category/${article.category.slug}`} className="hover:text-red-600">{article.category.name}</Link>
      </nav>

      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl md:text-5xl font-black mb-6 leading-tight text-gray-900">
          {decodeHTMLEntities(article.title)}
        </h1>
        
        <div className="flex flex-wrap items-center justify-between border-y py-4 mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold">
              VN
            </div>
            <div>
              <p className="text-sm font-bold flex items-center gap-1">
                <User size={14} />
                VinaNews Editor
              </p>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {new Date(article.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            {/* Social Share Buttons Placeholder */}
            <button className="p-2 rounded-full border hover:bg-gray-50 transition-colors text-blue-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </button>
            <button className="p-2 rounded-full border hover:bg-gray-50 transition-colors text-sky-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="lucide lucide-twitter"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
            </button>
          </div>
        </div>

        {article.imageUrl && (
          <figure className="mb-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100 shadow-lg">
              <img 
                src={article.imageUrl} 
                alt={decodeHTMLEntities(article.title)}
                className="object-cover w-full h-full"
              />
            </div>
            {article.excerpt && (
              <figcaption className="mt-4 text-center text-sm text-gray-500 italic bg-gray-50 py-2 rounded-lg">
                {article.excerpt}
              </figcaption>
            )}
          </figure>
        )}
      </header>

      {/* AI Summary */}
      <AISummary articleId={article.id} />

      {/* Content */}
      <div className="prose prose-lg max-w-none mb-12 prose-headings:font-black prose-a:text-red-600 prose-img:rounded-2xl prose-p:leading-relaxed text-gray-800">
        <div dangerouslySetInnerHTML={{ __html: article.content }} />
      </div>

      {/* Source */}
      {article.sourceUrl && (
        <div className="bg-gray-50 p-6 rounded-2xl mb-12 text-sm text-gray-500 border border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-gray-900 uppercase tracking-wider text-xs">Nguồn tin gốc:</span>
          </div>
          <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline break-all font-medium">
            {article.sourceUrl}
          </a>
        </div>
      )}

      {/* Interactions: Like, Save, Share */}
      <LikeSaveButtons 
        articleId={article.id}
        initialLiked={isLiked}
        initialSaved={isSaved}
        likesCount={article._count.likes}
      />

      {/* Comments Section */}
      <CommentSection articleId={article.id} />

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="border-t pt-12">
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-8 flex items-center gap-2">
            <ChevronRight className="text-red-600" />
            Bài viết liên quan
          </h2>
          <RelatedArticlesModalList articles={relatedArticlesForModal} />
        </section>
      )}
    </article>
  )
}
