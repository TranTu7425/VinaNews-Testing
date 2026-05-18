import Link from "next/link"
import { decodeHTMLEntities } from "@/lib/utils"

interface Article {
  id: string
  title: string
  slug: string
  imageUrl: string | null
  excerpt: string | null
  createdAt: Date
}

interface CategorySectionProps {
  category: {
    id: string
    name: string
    slug: string
    articles: Article[]
  }
  layoutType: 'grid' | 'list' | 'row' | 'featured'
}

export default function CategorySection({ category, layoutType }: CategorySectionProps) {
  const { articles, name, slug } = category
  if (articles.length === 0) return null

  const mainArticle = articles[0]
  const otherArticles = articles.slice(1)

  return (
    <section className="mb-16">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 mb-6 relative">
        <div className="relative">
          <Link href={`/category/${slug}`} className="text-xl font-black uppercase tracking-tighter hover:text-red-600 transition-colors inline-block pb-2">
            {name}
          </Link>
          <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-900 z-10" />
        </div>
        <Link href={`/category/${slug}`} className="text-[10px] font-bold text-gray-400 hover:text-red-600 uppercase tracking-widest pb-2">
          Xem tất cả
        </Link>
      </div>

      {/* Layout Variants */}
      {layoutType === 'featured' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-stretch">
          <div className="lg:col-span-7 group h-full">
            <Link href={`/article/${mainArticle.slug}`} className="block h-full">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100 mb-4">
                {mainArticle.imageUrl && (
                  <img 
                    src={mainArticle.imageUrl} 
                    alt={mainArticle.title} 
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105" 
                    loading="lazy"
                  />
                )}
              </div>
              <h3 className="text-2xl font-black leading-tight group-hover:text-red-600 transition-colors line-clamp-2">
                {decodeHTMLEntities(mainArticle.title)}
              </h3>
              <p className="mt-3 text-gray-600 text-sm line-clamp-2">{decodeHTMLEntities(mainArticle.excerpt)}</p>
            </Link>
          </div>
          <div className="lg:col-span-5 flex flex-col h-full">
            {otherArticles.slice(0, 5).map(article => (
              <Link
                key={article.id}
                href={`/article/${article.slug}`}
                className="group flex-1 flex gap-4 items-start border-b border-gray-100 py-3 first:pt-0 last:border-0 last:pb-0"
              >
                <div className="relative w-36 h-24 md:w-40 md:h-28 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  {article.imageUrl && (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                    />
                  )}
                </div>
                <div className="flex-grow min-w-0">
                  <h4 className="text-[15px] font-bold leading-snug group-hover:text-red-600 transition-colors line-clamp-2">
                    {decodeHTMLEntities(article.title)}
                  </h4>
                  <p className="mt-2 text-xs text-gray-600 leading-relaxed line-clamp-2">
                    {decodeHTMLEntities(article.excerpt) || "Đọc thêm để xem chi tiết nội dung bài viết."}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500 font-semibold">
                    <span>Ngày đăng: {new Date(article.createdAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {layoutType === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {articles.slice(0, 4).map(article => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 mb-4">
                {article.imageUrl && <img src={article.imageUrl} alt={decodeHTMLEntities(article.title)} className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105" />}
              </div>
              <h3 className="text-sm font-bold leading-tight group-hover:text-red-600 transition-colors line-clamp-2">
                {decodeHTMLEntities(article.title)}
              </h3>
            </Link>
          ))}
        </div>
      )}

      {layoutType === 'row' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {articles.slice(0, 3).map(article => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group flex gap-4">
              <div className="relative w-32 h-24 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                {article.imageUrl && <img src={article.imageUrl} alt={decodeHTMLEntities(article.title)} className="object-cover w-full h-full" />}
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight group-hover:text-red-600 transition-colors line-clamp-3">
                  {decodeHTMLEntities(article.title)}
                </h3>
                <span className="text-[10px] text-gray-400 mt-2 block uppercase font-bold">
                  {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {layoutType === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {articles.slice(0, 6).map(article => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group flex gap-3 items-start border-b border-gray-50 pb-3 last:border-0">
              <div className="w-1.5 h-1.5 rounded-full bg-red-600 mt-1.5 flex-shrink-0" />
              <h4 className="text-sm font-medium leading-snug group-hover:text-red-600 transition-colors line-clamp-1">
                {decodeHTMLEntities(article.title)}
              </h4>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
