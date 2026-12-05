import type { Options, Preferences, RecommendationResponse, Outfit } from '../types/fashion'

const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${base}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try { const body = await response.json(); message = body.detail || message } catch { /* use status message */ }
    throw new Error(message)
  }
  return response.json() as Promise<T>
}
export const api = {
  health: () => request<{ status: string; dataset_initialized: boolean; available_record_count: number; recommendation_engine_ready: boolean; message?: string }>('/api/health'),
  options: async () => (await request<{ fields: Options }>('/api/options')).fields,
  recommend: (preferences: Preferences) => request<RecommendationResponse>('/api/recommend', { method: 'POST', body: JSON.stringify(preferences) }),
  outfit: (id: string) => request<Outfit>(`/api/outfits/${encodeURIComponent(id)}`),
  imageUrl: (path: string) => `${base}${path}`,
}
