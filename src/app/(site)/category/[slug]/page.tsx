import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { decodeHTMLEntities } from "@/lib/utils"

interface CategoryPageProps {
  params: {
    slug: string
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      articles: {
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        take: 20
      }
    }
  })

  if (!category) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Category Header */}
      <div className="mb-12 border-b-2 border-red-600 pb-4 flex items-center justify-between">
        <h1 className="text-3xl font-black uppercase tracking-tighter text-gray-900">
          {category.name}
        </h1>
        <span className="text-sm text-gray-500 font-bold uppercase tracking-widest">
          {category.articles.length} bài viết
        </span>
      </div>

      {category.articles.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-3xl">
          <p className="text-gray-500">Chưa có bài viết nào trong danh mục này.</p>
          <Link href="/" className="text-red-600 hover:underline mt-4 inline-block font-bold">
            Quay lại trang chủ
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {category.articles.map((article) => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group flex flex-col">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100 mb-6">
                {article.imageUrl ? (
                  <img 
                    src={article.imageUrl} 
                    alt={decodeHTMLEntities(article.title)}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
              <h2 className="text-xl font-bold leading-tight group-hover:text-red-600 transition-colors line-clamp-2 mb-3">
                {decodeHTMLEntities(article.title)}
              </h2>
              <p className="text-sm text-gray-500 line-clamp-3 mb-4">
                {decodeHTMLEntities(article.excerpt)}
              </p>
              <div className="mt-auto pt-4 border-t flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                </span>
                <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest group-hover:underline">
                  Đọc tiếp →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
