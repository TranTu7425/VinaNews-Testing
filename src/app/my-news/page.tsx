import { getServerSession } from "next-auth"
import { authOptions } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { decodeHTMLEntities } from "@/lib/utils"

export default async function MyNewsPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  if (!userId) {
    redirect("/login")
  }

  const savedArticles = await prisma.savedArticle.findMany({
    where: { userId },
    include: { article: true },
    orderBy: { createdAt: 'desc' }
  })

  const readingHistory = await prisma.readingHistory.findMany({
    where: { userId },
    include: { article: true },
    orderBy: { readAt: 'desc' },
    take: 20
  })

  return (
    <div className="container mx-auto p-4 space-y-8">
      <h1 className="text-3xl font-bold">My News</h1>
      
      <section>
        <h2 className="text-2xl font-semibold mb-4">Saved Articles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedArticles.map(({ article }) => (
            <div key={article.id} className="border p-4 rounded shadow-sm">
              <h3 className="text-xl font-semibold mb-2">
                <Link href={`/article/${article.slug}`}>{decodeHTMLEntities(article.title)}</Link>
              </h3>
              <p className="text-gray-600 mb-2">{decodeHTMLEntities(article.excerpt)}</p>
            </div>
          ))}
          {savedArticles.length === 0 && <p>No saved articles.</p>}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Reading History</h2>
        <ul className="space-y-2">
          {readingHistory.map(({ article, readAt }) => (
            <li key={article.id} className="border-b pb-2">
              <Link href={`/article/${article.slug}`} className="text-blue-600 hover:underline">
                {decodeHTMLEntities(article.title)}
              </Link>
              <span className="text-sm text-gray-500 ml-4">
                {new Date(readAt).toLocaleString()}
              </span>
            </li>
          ))}
          {readingHistory.length === 0 && <p>No reading history.</p>}
        </ul>
      </section>
    </div>
  )
}
