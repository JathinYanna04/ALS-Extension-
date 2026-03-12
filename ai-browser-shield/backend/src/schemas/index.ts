import { z } from 'zod'

export const ReportSchema = z.object({
  url: z.string().url({ message: 'Must be a valid URL' }).max(2048),
  category: z.enum(['phishing', 'scam', 'malware', 'redirect', 'popup_abuse', 'other']),
  description: z.string().max(500).optional(),
  signals: z.record(z.unknown()).optional(),
})

export const UrlScanSchema = z.object({
  url: z.string().url().max(2048),
  signals: z.object({
    typosquatScore:     z.number().min(0).max(25),
    suspiciousTLD:      z.number().min(0).max(15),
    ipAsHostname:       z.number().min(0).max(20),
    longSubdomains:     z.number().min(0).max(10),
    suspiciousKeywords: z.number().min(0).max(15),
    encodedChars:       z.number().min(0).max(10),
    pathEntropy:        z.number().min(0).max(10),
    portAnomaly:        z.number().min(0).max(10),
  }),
})

export const FileScanSchema = z.object({
  filename:       z.string().max(255),
  extension:      z.string().max(20),
  mimeType:       z.string().max(100),
  sizeBytes:      z.number().positive(),
  sourceUrl:      z.string().url().max(2048),
  contentSnippet: z.string().max(2000).optional(),
})

export type ReportInput   = z.infer<typeof ReportSchema>
export type UrlScanInput  = z.infer<typeof UrlScanSchema>
export type FileScanInput = z.infer<typeof FileScanSchema>
