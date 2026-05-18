import { fetchAndSaveRSS } from '@/lib/rss'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const newArticlesCount = await fetchAndSaveRSS()
    return NextResponse.json({
      success: true,
      message: `Successfully fetched and saved ${newArticlesCount} new articles.`,
    })
  } catch (error) {
    console.error('Error in fetch-rss cron:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch RSS feeds' },
      { status: 500 }
    )
  }
}
