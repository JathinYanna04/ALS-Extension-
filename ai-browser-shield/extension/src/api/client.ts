import type { ThreatReport, UrlScanResult, FileScanResult, DomainScore, CommunityReport, SignalMap } from '../types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1'

async function post<T>(path: string, body: unknown): Promise<T | null> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Extension-Version': '1.0.0' },
      body: JSON.stringify(body),
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'X-Extension-Version': '1.0.0' },
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export async function scanUrl(url: string, signals: SignalMap): Promise<UrlScanResult | null> {
  return post('/scan/url', { url, signals })
}

export async function scanFile(data: {
  filename: string
  extension: string
  mimeType: string
  sizeBytes: number
  sourceUrl: string
  contentSnippet?: string
}): Promise<FileScanResult | null> {
  return post('/scan/file', data)
}

export async function submitReport(report: ThreatReport): Promise<{ status: string } | null> {
  return post('/reports', report)
}

export async function getRecentFeed(): Promise<CommunityReport[]> {
  const data = await get<CommunityReport[]>('/reports/recent')
  return data || []
}

export async function getDomainScore(domain: string): Promise<DomainScore | null> {
  return get(`/scan/domain/${domain}/score`)
}
