import { prisma } from '../db/client'
import { cacheGetJSON, cacheSetJSON, keys } from './cache.service'
import { analyzeUrl, analyzeFile } from '../ai/client'
import type { UrlScanInput, FileScanInput } from '../schemas'

export async function scanUrl(data: UrlScanInput) {
  const cacheKey = keys.urlScan(data.url)

  // Check cache
  const cached = await cacheGetJSON(cacheKey)
  if (cached) return { ...cached, cached: true }

  const riskScore = Math.min(100, Object.values(data.signals).reduce((a, b) => a + b, 0))
  const result = await analyzeUrl(data.url, data.signals, riskScore)

  // Cache for 1 hour
  await cacheSetJSON(cacheKey, result, 3600)

  // Save to DB
  let domain = ''
  try { domain = new URL(data.url).hostname } catch { domain = data.url }

  await prisma.detectionEvent.create({
    data: {
      eventType: 'url_threat',
      domain,
      url: data.url,
      riskScore,
      riskLevel: result.riskLevel,
      signals: data.signals as any,
      aiExplanation: result.explanation,
    }
  }).catch(() => {}) // non-blocking

  return { ...result, cached: false }
}

export async function scanFile(data: FileScanInput) {
  const result = await analyzeFile(data)

  let domain = ''
  try { domain = new URL(data.sourceUrl).hostname } catch { domain = data.sourceUrl }

  await prisma.fileScan.create({
    data: {
      filename: data.filename,
      extension: data.extension,
      mimeType: data.mimeType,
      sizeBytes: BigInt(data.sizeBytes),
      sourceUrl: data.sourceUrl,
      verdict: result.verdict,
      confidence: result.confidence,
      aiExplanation: result.explanation,
      indicators: result.indicators,
    }
  }).catch(() => {})

  return result
}

export async function getDomainScore(domain: string) {
  const cacheKey = keys.domainScore(domain)
  const cached = await cacheGetJSON(cacheKey)
  if (cached) return cached

  const score = await prisma.domainScore.findUnique({ where: { domain } })
  if (!score) return null

  await cacheSetJSON(cacheKey, score, 600) // 10 min TTL
  return score
}
