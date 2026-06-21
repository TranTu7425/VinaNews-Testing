import Parser from 'rss-parser'
import slugify from 'slugify'
import { prisma } from '@/lib/prisma'
import * as cheerio from 'cheerio'
import * as entities from 'entities'
import { createNotification } from '@/app/actions/notifications'

const parser = new Parser()

type RssItem = Parser.Item & Record<string, any>

function normalizeImageUrl(url?: string | null) {
  if (!url) return null
  const normalized = url.trim()
  if (!normalized) return null
  if (normalized.startsWith('//')) return `https:${normalized}`
  return normalized
}

function pickImageFromHtml(html?: string | null) {
  if (!html) return null

  const imgMatch =
    html.match(/<img[^>]+src=['"]([^'">]+)['"]/i) ||
    html.match(/<img[^>]+data-src=['"]([^'">]+)['"]/i)

  return normalizeImageUrl(imgMatch?.[1] ?? null)
}

function pickImageFromMediaField(field: unknown) {
  if (!field) return null

  if (typeof field === 'string') {
    return normalizeImageUrl(field)
  }

  if (Array.isArray(field)) {
    for (const item of field) {
      const url =
        item?.url ||
        item?.href ||
        item?.$?.url ||
        item?.$?.href
      const normalized = normalizeImageUrl(url ?? null)
      if (normalized) return normalized
    }
    return null
  }

  const candidate = field as Record<string, any>
  return normalizeImageUrl(
    candidate.url ||
      candidate.href ||
      candidate.$?.url ||
      candidate.$?.href ||
      null
  )
}

function pickImageFromItem(item: RssItem) {
  return (
    normalizeImageUrl(item.enclosure?.url ?? null) ||
    pickImageFromMediaField(item.image) ||
    pickImageFromMediaField(item.thumbnail) ||
    pickImageFromMediaField(item['media:content']) ||
    pickImageFromMediaField(item['media:thumbnail']) ||
    pickImageFromHtml(item.content ?? null) ||
    pickImageFromHtml(item.description ?? null)
  )
}

async function fetchFullContent(url: string, source: string) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    })
    const html = await response.text()
    const $ = cheerio.load(html)
    
    let content = ''
    
    if (source === 'VNExpress') {
      // VNExpress selectors
      $('.fck_detail p').each((i, el) => {
        content += `<p>${$(el).html()}</p>`
      })
    } else if (source === 'Tuổi Trẻ') {
      // Tuổi Trẻ selectors
      $('#main-detail-body p').each((i, el) => {
        content += `<p>${$(el).html()}</p>`
      })
    } else if (source === 'Thanh Niên') {
      // Thanh Niên selectors
      $('.detail-content p').each((i, el) => {
        content += `<p>${$(el).html()}</p>`
      })
    } else if (source === 'VietnamNet') {
      // VietnamNet selectors
      $('.maincontent p').each((i, el) => {
        content += `<p>${$(el).html()}</p>`
      })
    } else if (source === 'Dân Trí') {
      // Dân Trí selectors
      $('.singular-content p').each((i, el) => {
        content += `<p>${$(el).html()}</p>`
      })
    }

    return content || null
  } catch (error) {
    console.error(`Error fetching full content from ${url}:`, error)
    return null
  }
}

async function fetchImageFromArticlePage(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    })
    const html = await response.text()
    const $ = cheerio.load(html)

    return normalizeImageUrl(
      $('meta[property="og:image"]').attr('content') ||
        $('meta[property="og:image:secure_url"]').attr('content') ||
        $('meta[name="twitter:image"]').attr('content') ||
        $('meta[itemprop="image"]').attr('content') ||
        $('link[rel="image_src"]').attr('href') ||
        null
    )
  } catch (error) {
    console.error(`Error fetching article image from ${url}:`, error)
    return null
  }
}

const RSS_FEEDS = [
  // VNExpress
  { url: 'https://vnexpress.net/rss/tin-moi-nhat.rss', category: 'Tin mới nhất', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/thoi-su.rss', category: 'Thời sự', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/the-gioi.rss', category: 'Thế giới', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/kinh-doanh.rss', category: 'Kinh doanh', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/giai-tri.rss', category: 'Giải trí', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/the-thao.rss', category: 'Thể thao', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/phap-luat.rss', category: 'Pháp luật', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/giao-duc.rss', category: 'Giáo dục', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/suc-khoe.rss', category: 'Sức khỏe', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/doi-song.rss', category: 'Đời sống', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/du-lich.rss', category: 'Du lịch', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/khoa-hoc.rss', category: 'Khoa học', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/so-hoa.rss', category: 'Công nghệ', source: 'VNExpress' },
  { url: 'https://vnexpress.net/rss/xe.rss', category: 'Xe', source: 'VNExpress' },

  // Tuổi Trẻ
  { url: 'https://tuoitre.vn/rss/tin-moi-nhat.rss', category: 'Tin mới nhất', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/thoi-su.rss', category: 'Thời sự', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/the-gioi.rss', category: 'Thế giới', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/phap-luat.rss', category: 'Pháp luật', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/kinh-doanh.rss', category: 'Kinh doanh', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/xe.rss', category: 'Xe', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/van-hoa.rss', category: 'Văn hóa', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/giai-tri.rss', category: 'Giải trí', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/the-thao.rss', category: 'Thể thao', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/giao-duc.rss', category: 'Giáo dục', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/khoa-hoc.rss', category: 'Khoa học', source: 'Tuổi Trẻ' },
  { url: 'https://tuoitre.vn/rss/suc-khoe.rss', category: 'Sức khỏe', source: 'Tuổi Trẻ' },

  // Thanh Niên
  { url: 'https://thanhnien.vn/rss/home.rss', category: 'Tin mới nhất', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/thoi-su.rss', category: 'Thời sự', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/the-gioi.rss', category: 'Thế giới', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/kinh-te.rss', category: 'Kinh doanh', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/doi-song.rss', category: 'Đời sống', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/suc-khoe.rss', category: 'Sức khỏe', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/gioi-tre.rss', category: 'Giới trẻ', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/giao-duc.rss', category: 'Giáo dục', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/the-thao.rss', category: 'Thể thao', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/van-hoa.rss', category: 'Văn hóa', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/giai-tri.rss', category: 'Giải trí', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/cong-nghe-game.rss', category: 'Công nghệ', source: 'Thanh Niên' },
  { url: 'https://thanhnien.vn/rss/xe.rss', category: 'Xe', source: 'Thanh Niên' },

  // VietnamNet
  { url: 'https://vietnamnet.vn/rss/tin-moi-nhat.rss', category: 'Tin mới nhất', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/thoi-su.rss', category: 'Thời sự', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/the-gioi.rss', category: 'Thế giới', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/kinh-doanh.rss', category: 'Kinh doanh', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/giai-tri.rss', category: 'Giải trí', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/the-thao.rss', category: 'Thể thao', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/suc-khoe.rss', category: 'Sức khỏe', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/giao-duc.rss', category: 'Giáo dục', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/thong-tin-truyen-thong.rss', category: 'Công nghệ', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/phap-luat.rss', category: 'Pháp luật', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/doi-song.rss', category: 'Đời sống', source: 'VietnamNet' },
  { url: 'https://vietnamnet.vn/rss/du-lich.rss', category: 'Du lịch', source: 'VietnamNet' },

  // Dân Trí
  { url: 'https://dantri.com.vn/rss/home.rss', category: 'Tin mới nhất', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/xa-hoi.rss', category: 'Thời sự', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/the-gioi.rss', category: 'Thế giới', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/kinh-doanh.rss', category: 'Kinh doanh', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/bat-dong-san.rss', category: 'Bất động sản', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/the-thao.rss', category: 'Thể thao', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/lao-dong-viec-lam.rss', category: 'Việc làm', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/tam-long-nhan-ai.rss', category: 'Nhân ái', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/suc-khoe.rss', category: 'Sức khỏe', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/van-hoa.rss', category: 'Văn hóa', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/giai-tri.rss', category: 'Giải trí', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/suc-manh-so.rss', category: 'Công nghệ', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/o-to-xe-may.rss', category: 'Xe', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/du-lich.rss', category: 'Du lịch', source: 'Dân Trí' },
  { url: 'https://dantri.com.vn/rss/giao-duc.rss', category: 'Giáo dục', source: 'Dân Trí' },
]

export async function fetchAndSaveRSS() {
  let newArticlesCount = 0
  const startTime = Date.now()

  // Shuffle feeds to avoid hitting the same source too many times in a row
  const shuffledFeeds = [...RSS_FEEDS].sort(() => Math.random() - 0.5)

  for (const feedConfig of shuffledFeeds) {
    try {
      // Set timeout for each feed fetch
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout

      const feed = await parser.parseURL(feedConfig.url)
      clearTimeout(timeoutId)
      
      const categorySlug = slugify(feedConfig.category, { lower: true, locale: 'vi' })
      
      // Upsert category
      const category = await prisma.category.upsert({
        where: { slug: categorySlug },
        update: {},
        create: {
          name: feedConfig.category,
          slug: categorySlug
        }
      })

      // Process items in batches to avoid overwhelming DB
      const itemsToProcess = feed.items.slice(0, 10) // Only take top 10 latest from each feed
      
      for (const item of itemsToProcess as RssItem[]) {
        if (!item.title || !item.link) continue

        // Decode HTML entities in title and content snippet
        const decodedTitle = entities.decodeHTML(item.title)
        const cleanExcerpt = entities.decodeHTML(
          item.contentSnippet || item.content?.replace(/<[^>]*>?/gm, '').substring(0, 200) || ''
        )

        // Fast check for existing article
        const existingArticle = await prisma.article.findUnique({
          where: { sourceUrl: item.link },
          select: { id: true, imageUrl: true }
        })

        let imageUrl = pickImageFromItem(item)

        if (existingArticle) {
          if (!existingArticle.imageUrl) {
            if (!imageUrl) {
              imageUrl = await fetchImageFromArticlePage(item.link)
            }

            if (imageUrl) {
              await prisma.article.update({
                where: { id: existingArticle.id },
                data: { imageUrl }
              })
            }
          }
          continue
        }

        let baseSlug = slugify(decodedTitle, { lower: true, strict: true, locale: 'vi' })
        
        try {
          // Fetch full content if possible
          const response = await fetch(item.link, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
          })
          const html = await response.text()
          const $ = cheerio.load(html)

          // 4. Try to get image from Open Graph tags (Most reliable for full articles)
          if (!imageUrl) {
            imageUrl = normalizeImageUrl(
              $('meta[property="og:image"]').attr('content') ||
              $('meta[property="og:image:secure_url"]').attr('content') ||
              $('meta[name="twitter:image"]').attr('content') ||
              $('meta[itemprop="image"]').attr('content') ||
              $('link[rel="image_src"]').attr('href') ||
              null
            )
          }

          let content = ''
          const source = feedConfig.source
          
          if (source === 'VNExpress') {
            $('.fck_detail p').each((i, el) => { content += `<p>${$(el).html()}</p>` })
          } else if (source === 'Tuổi Trẻ') {
            $('#main-detail-body p').each((i, el) => { content += `<p>${$(el).html()}</p>` })
          } else if (source === 'Thanh Niên') {
            $('.detail-content p').each((i, el) => { content += `<p>${$(el).html()}</p>` })
          } else if (source === 'VietnamNet') {
            $('.maincontent p').each((i, el) => { content += `<p>${$(el).html()}</p>` })
          } else if (source === 'Dân Trí') {
            $('.singular-content p').each((i, el) => { content += `<p>${$(el).html()}</p>` })
          }
          
          const newArticle = await prisma.article.create({
            data: {
              title: decodedTitle,
              slug: `${baseSlug}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              content: content || item.content || item.contentSnippet || '',
              excerpt: cleanExcerpt,
              imageUrl: imageUrl,
              published: true,
              sourceUrl: item.link,
              categoryId: category.id,
              createdAt: item.pubDate ? new Date(item.pubDate) : new Date()
            }
          })
          
          // Notify users about new high-importance articles (e.g., from "Tin mới nhất")
          if (feedConfig.category === "Tin mới nhất") {
            // In a real app, only notify interested users. Here we'll notify all active users
            // (Limit to top users to avoid massive DB operations for this demo)
            const activeUsers = await prisma.user.findMany({
              take: 50, // Notify up to 50 recent users
              select: { id: true }
            });

            for (const user of activeUsers) {
              await createNotification(
                user.id,
                "NEW_ARTICLE",
                "Tin nóng mới nhất",
                `${newArticle.title}`,
                `/article/${newArticle.slug}`
              );
            }
          }
          
          newArticlesCount++
        } catch (dbError) {
          console.error(`DB Error saving article: ${item.title}`, dbError)
        }
      }
    } catch (error: any) {
      console.error(`Error fetching RSS from ${feedConfig.url}:`, error.message)
    }
  }

  console.log(`RSS Fetch completed in ${Date.now() - startTime}ms. Added ${newArticlesCount} articles.`)
  return newArticlesCount
}
