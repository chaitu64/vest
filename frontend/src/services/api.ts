import type { Options, Preferences, RecommendationResponse, Outfit } from '../types/fashion'

const configuredBase = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL
const fallbackBase = import.meta.env.PROD ? 'https://vest-stc2.onrender.com' : 'http://localhost:8000'
const parsedBase = new URL(configuredBase || fallbackBase)
if (import.meta.env.PROD && parsedBase.protocol !== 'https:') throw new Error('The production API URL must use HTTPS.')
const base = `${parsedBase.origin}${parsedBase.pathname.replace(/\/+$/, '').replace(/\/api$/i, '')}`

const sleep = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms))
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${base}${path}`
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 25_000)
    try {
      const response = await fetch(url, { ...init, signal: controller.signal, headers: { 'Content-Type': 'application/json', ...init?.headers } })
      window.clearTimeout(timeout)
      if (response.ok) return await response.json() as T
      let message = `Request failed (${response.status})`
      try { const body = await response.json(); message = body.detail || message } catch { /* use status message */ }
      if (![502, 503, 504].includes(response.status) || attempt === 2) throw new Error(message)
      lastError = new Error(message)
    } catch (error) {
      window.clearTimeout(timeout)
      if (error instanceof Error && error.name !== 'AbortError' && error.name !== 'TypeError') throw error
      lastError = error
      if (attempt === 2) throw new Error(`Could not reach the recommendation service at ${base}. Check the Vercel API URL and backend availability.`)
    }
    await sleep(700 * (2 ** attempt))
  }
  throw lastError instanceof Error ? lastError : new Error('The recommendation service is unavailable.')
}
export const api = {
  health: () => request<{ status: string; dataset_initialized: boolean; available_record_count: number; recommendation_engine_ready: boolean; message?: string }>('/api/health'),
  options: async () => (await request<{ fields: Options }>('/api/options')).fields,
  recommend: (preferences: Preferences) => request<RecommendationResponse>('/api/recommend', { method: 'POST', body: JSON.stringify(preferences) }),
  outfit: (id: string) => request<Outfit>(`/api/outfits/${encodeURIComponent(id)}`),
  imageUrl: (path: string) => `${base}${path}`,
}
