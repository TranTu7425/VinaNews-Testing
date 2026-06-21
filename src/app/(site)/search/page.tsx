import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Search, Calendar, ChevronRight } from "lucide-react"
import { decodeHTMLEntities } from "@/lib/utils"
import SearchFilters from "@/components/SearchFilters"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; time?: string }>
}) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q || ""
  const categorySlug = resolvedSearchParams.category || ""
  const timeParam = resolvedSearchParams.time || "all"

  // Date filter logic
  let dateFilter = undefined
  if (timeParam !== "all") {
    const now = new Date()
    if (timeParam === "today") {
      dateFilter = { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) }
    } else if (timeParam === "3days") {
      dateFilter = { gte: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) }
    } else if (timeParam === "7days") {
      dateFilter = { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) }
    } else if (timeParam === "30days") {
      dateFilter = { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) }
    }
  }

  // Fetch articles and categories in parallel
  const [articles, categories] = await Promise.all([
    prisma.article.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { excerpt: { contains: query, mode: 'insensitive' } },
          { content: { contains: query, mode: 'insensitive' } },
        ],
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(dateFilter ? { createdAt: dateFilter } : {})
      },
      include: { category: true },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.category.findMany({
      where: { published: true },
      orderBy: { name: 'asc' }
    })
  ])

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* Header tìm kiếm */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-red-600">Trang chủ</Link>
            <ChevronRight size={14} />
            <span className="text-gray-900 font-medium">Tìm kiếm</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-gray-900 flex items-center gap-3">
            <Search className="text-red-600" size={32} />
            KẾT QUẢ TÌM KIẾM
          </h1>
          <p className="mt-2 text-gray-600">
            {query ? (
              <>Tìm thấy <span className="font-bold text-red-600">{articles.length}</span> kết quả cho từ khóa <span className="font-bold">"{query}"</span></>
            ) : (
              <>Tìm thấy <span className="font-bold text-red-600">{articles.length}</span> kết quả</>
            )}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar lọc */}
          <div className="lg:col-span-1">
            <SearchFilters 
              categories={categories}
              categorySlug={categorySlug}
              timeParam={timeParam}
              query={query}
            />
          </div>

          {/* Danh sách bài viết */}
          <div className="lg:col-span-3">
            {articles.length > 0 ? (
              <div className="space-y-6">
                {articles.map((article) => (
                  <article key={article.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                    <div className="flex flex-col md:flex-row">
                      {article.imageUrl && (
                        <div className="md:w-1/3 relative h-48 md:h-auto overflow-hidden">
                          <img 
                            src={article.imageUrl} 
                            alt={decodeHTMLEntities(article.title)}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-6 md:w-2/3 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-xs font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2 py-1 rounded">
                              {article.category.name}
                            </span>
                            <div className="flex items-center gap-1 text-xs text-gray-400">
                              <Calendar size={12} />
                              {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                            </div>
                          </div>
                          <h2 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors line-clamp-2">
                            <Link href={`/article/${article.slug}`}>
                              {decodeHTMLEntities(article.title)}
                            </Link>
                          </h2>
                          <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                            {decodeHTMLEntities(article.excerpt)}
                          </p>
                        </div>
                        <Link 
                          href={`/article/${article.slug}`}
                          className="text-sm font-bold text-gray-900 flex items-center gap-1 hover:text-red-600 transition-colors"
                        >
                          Đọc tiếp
                          <ChevronRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gray-300">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search size={40} className="text-gray-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Không tìm thấy kết quả nào</h3>
                <p className="text-gray-500">
                  Rất tiếc, chúng tôi không tìm thấy bài viết nào phù hợp với từ khóa <span className="font-bold text-gray-900">"{query}"</span>.
                </p>
                <div className="mt-8">
                  <Link 
                    href="/"
                    className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-red-600 hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
                  >
                    Quay lại trang chủ
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
