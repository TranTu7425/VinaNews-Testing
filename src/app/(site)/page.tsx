import { prisma } from "@/lib/prisma"
import Link from "next/link"
import CategorySection from "@/components/CategorySection"
import { decodeHTMLEntities } from "@/lib/utils"

export const revalidate = 3600 // Revalidate every hour

export default async function Home() {
  // 1. Fetch tin mới nhất cho Hero Section
  const latestArticles = await prisma.article.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { category: true }
  })

  // 2. Fetch các danh mục quan trọng để hiển thị theo khối
  const categoriesWithArticles = await prisma.category.findMany({
    where: {
      published: true,
      articles: {
        some: { published: true }
      }
    },
    include: {
      articles: {
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    },
    take: 12
  })

  if (latestArticles.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Chưa có bài viết nào</h2>
        <Link 
          href="/api/cron/fetch-rss" 
          className="inline-block bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-700 transition"
        >
          Cập nhật tin mới từ RSS
        </Link>
      </div>
    )
  }

  const heroArticle = latestArticles[0]
  const sideArticles = latestArticles.slice(1, 6)

  // Layout types for categories
  const layoutTypes: ('grid' | 'list' | 'row' | 'featured')[] = ['featured', 'grid', 'row', 'list', 'featured', 'grid']
  const richLayoutSlugs = new Set(['tin-moi-nhat', 'kinh-doanh', 'giai-tri', 'van-hoa'])

  return (
    <div className="container mx-auto px-4 py-6">
      {heroArticle?.imageUrl && (
        <link rel="preload" href={heroArticle.imageUrl} as="image" fetchPriority="high" />
      )}
      {/* 1. Hero Section: Tin tiêu điểm */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-stretch mb-20">
        {/* Main Hero (Left) */}
        <div className="lg:col-span-7 group h-full">
          <Link href={`/article/${heroArticle.slug}`} className="block h-full">
            <div className="relative h-full min-h-[420px] lg:min-h-[620px] overflow-hidden rounded-2xl bg-gray-200">
              {heroArticle.imageUrl ? (
                <img 
                  src={heroArticle.imageUrl} 
                  alt={heroArticle.title}
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                  loading="eager"
                  fetchPriority="high"
                  style={{ color: 'transparent' }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-8 text-white w-full">
                <div className="min-h-[24px] mb-4">
                  <span className="inline-block px-3 py-1 bg-red-600 text-[10px] font-black rounded uppercase tracking-[0.2em]">
                    {heroArticle.category.name}
                  </span>
                </div>
                <h1 className="text-3xl md:text-5xl font-black mb-4 leading-[1.1] group-hover:text-red-500 transition-colors line-clamp-3 min-h-[3.3em]">
                  {decodeHTMLEntities(heroArticle.title)}
                </h1>
                <p className="text-gray-300 text-sm md:text-base line-clamp-2 max-w-3xl font-medium min-h-[2.8em]">
                  {decodeHTMLEntities(heroArticle.excerpt)}
                </p>
              </div>
            </div>
          </Link>
        </div>

        {/* Side News (Right) */}
        <div className="lg:col-span-5 flex flex-col gap-6 h-full">
          <div className="flex items-center justify-between border-b border-gray-200 relative">
            <div className="relative">
              <h3 className="text-sm font-black uppercase tracking-widest pb-2">Tin nổi bật</h3>
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 z-10" />
            </div>
          </div>
          <div className="flex flex-col h-full">
            {sideArticles.map((article) => (
              <Link
                key={article.id}
                href={`/article/${article.slug}`}
                className="group flex-1 flex gap-4 items-start border-b border-gray-100 py-3 first:pt-0 last:border-0 last:pb-0"
              >
                <div className="relative w-36 h-24 md:w-44 md:h-28 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  {article.imageUrl ? (
                    <img 
                      src={article.imageUrl} 
                      alt={article.title}
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 font-bold">VINA</div>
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
                    <span className="font-black text-red-600 uppercase tracking-tight">{article.category.name}</span>
                    <span>•</span>
                    <span>Ngày đăng: {new Date(article.createdAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Category Sections with Diverse Layouts */}
      <div className="flex flex-col">
        {categoriesWithArticles.map((cat, index) => (
          <CategorySection 
            key={cat.id} 
            category={cat} 
            layoutType={richLayoutSlugs.has(cat.slug) ? 'featured' : layoutTypes[index % layoutTypes.length]} 
          />
        ))}
      </div>


    </div>
  )
}
