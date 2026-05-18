import { getServerSession } from "next-auth"
import { authOptions } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const articleId = id

  const existingSave = await prisma.savedArticle.findUnique({
    where: {
      articleId_userId: { articleId, userId }
    }
  })

  if (existingSave) {
    await prisma.savedArticle.delete({
      where: { id: existingSave.id }
    })
    return NextResponse.json({ saved: false })
  } else {
    await prisma.savedArticle.create({
      data: { articleId, userId }
    })
    return NextResponse.json({ saved: true })
  }
}
