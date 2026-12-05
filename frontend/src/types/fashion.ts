export const fields = ['gender', 'age_group', 'skin_tone', 'undertone', 'style_preference', 'hair_color', 'eye_color'] as const
export type Field = typeof fields[number]
export type Preferences = Record<Field, string>
export type Options = Record<Field, string[]>
export type Outfit = {
  outfit_id: string; rank: number; profile_similarity: number; image_url: string; image_available: boolean
  style_preference: string | null; topwear: string | null; bottomwear: string | null; footwear: string | null; accessories: string | null
  recommended_colors: string | null; primary_color: string | null; secondary_color: string | null; description: string | null
  matched_attributes: Field[]; unmatched_attributes: Field[]; quality?: string | null; quality_reason?: string | null
  attributes?: Partial<Preferences>
}
export type RecommendationResponse = { preferences: Preferences; count: number; recommendations: Outfit[] }
