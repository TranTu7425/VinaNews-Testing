'use client'

import { useEffect, useState } from "react"

interface RelatedArticleModalItem {
  id: string
  slug: string
  title: string
  imageUrl: string | null
  excerpt: string | null
  content: string
  sourceUrl: string | null
  createdAt: string
}

interface RelatedArticlesModalListProps {
  articles: RelatedArticleModalItem[]
}

export default function RelatedArticlesModalList({ articles }: RelatedArticlesModalListProps) {
  const [activeArticle, setActiveArticle] = useState<RelatedArticleModalItem | null>(null)

  useEffect(() => {
    if (!activeArticle) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveArticle(null)
      }
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [activeArticle])

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {articles.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveArticle(item)}
            className="group flex gap-4 text-left"
          >
            <div className="relative w-24 h-24 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Image</div>
              )}
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight group-hover:text-red-600 transition-colors line-clamp-2 mb-2">
                {item.title}
              </h3>
              <span className="text-[10px] text-gray-400 uppercase">
                {new Date(item.createdAt).toLocaleDateString('vi-VN')}
              </span>
            </div>
          </button>
        ))}
      </div>

      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center bg-black/70 p-4 md:p-8">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 md:p-10 shadow-2xl">
            <button
              type="button"
              aria-label="Đóng bài viết"
              onClick={() => setActiveArticle(null)}
              className="sticky top-0 ml-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 hover:text-red-600 hover:border-red-200 transition-colors"
            >
              ×
            </button>

            <h3 className="text-2xl md:text-4xl font-black leading-tight text-gray-900 mb-4">
              {activeArticle.title}
            </h3>

            <p className="text-xs text-gray-500 mb-6 uppercase">
              {new Date(activeArticle.createdAt).toLocaleString('vi-VN')}
            </p>

            {activeArticle.imageUrl && (
              <figure className="mb-6">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100">
                  <img
                    src={activeArticle.imageUrl}
                    alt={activeArticle.title}
                    className="object-cover w-full h-full"
                  />
                </div>
                {activeArticle.excerpt && (
                  <figcaption className="mt-3 text-center text-sm text-gray-500 italic">
                    {activeArticle.excerpt}
                  </figcaption>
                )}
              </figure>
            )}

            <div
              className="prose prose-lg max-w-none prose-headings:font-black prose-a:text-red-600 prose-img:rounded-2xl"
              dangerouslySetInnerHTML={{ __html: activeArticle.content }}
            />

            {activeArticle.sourceUrl && (
              <div className="bg-gray-50 p-4 rounded-xl mt-8 text-sm text-gray-500 flex items-center gap-2">
                <span className="font-bold">Nguồn:</span>
                <a
                  href={activeArticle.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-600 hover:underline break-all"
                >
                  {activeArticle.sourceUrl}
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
