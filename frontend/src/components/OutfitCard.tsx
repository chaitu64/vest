import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { Outfit } from '../types/fashion'
import { humanize } from '../lib/utils'
import { api } from '../services/api'
import { ColorPalette } from './ColorPalette'
import { OutfitDetails } from './OutfitDetails'

type ComponentKey = 'topwear' | 'bottomwear' | 'footwear' | 'accessories'
const components: [ComponentKey, string][] = [['topwear', 'Topwear'], ['bottomwear', 'Bottomwear'], ['footwear', 'Footwear'], ['accessories', 'Accessories']]
export function OutfitCard({ outfit, featured = false }: { outfit: Outfit; featured?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const imageMissing = imageFailed || !outfit.image_available
  return <article className={`group overflow-hidden border border-sand bg-white transition-shadow duration-300 hover:shadow-[0_14px_40px_rgba(45,40,31,.09)] ${featured ? 'xl:col-span-2' : ''}`}>
    <div className={`relative overflow-hidden bg-[#ebe7df] ${featured ? 'aspect-[1.25] sm:aspect-[1.55]' : 'aspect-[.92]'}`}>
      {!imageMissing ? <img src={api.imageUrl(outfit.image_url)} alt={`Look ${outfit.rank}: ${outfit.topwear || outfit.style_preference || 'fashion recommendation'}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" onError={() => setImageFailed(true)} /> : <div className="grid h-full place-items-center p-8 text-center text-xs text-stone-500">Image unavailable<br /><span className="mt-1 block text-[10px]">The outfit details remain available</span></div>}
      <div className="absolute left-4 top-4 flex h-9 min-w-9 items-center justify-center bg-white/95 px-2 text-[10px] font-semibold tracking-wide">LOOK {String(outfit.rank).padStart(2, '0')}</div>
      <div className="absolute bottom-4 right-4 bg-white/95 px-3 py-2 backdrop-blur-sm"><span className="block text-[8px] tracking-[.12em] text-stone-500">PROFILE SIMILARITY</span><span className="serif text-lg">{outfit.profile_similarity.toFixed(0)}%</span></div>
    </div>
    <div className={`p-5 ${featured ? 'sm:p-7' : ''}`}>
      <div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-semibold tracking-[.18em] text-olive">{humanize(outfit.style_preference || 'Personal edit')}</p><h3 className="serif mt-2 text-[25px] leading-tight">{humanize(outfit.topwear || 'A considered look')}</h3></div><ArrowUpRight size={17} className="mt-1 shrink-0 text-stone-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-olive" /></div>
      <div className="mt-5 border-t border-sand/80 pt-4"><p className="mb-3 text-[9px] font-semibold tracking-[.14em] text-stone-500">THE COLOR STORY</p><ColorPalette value={outfit.recommended_colors} /></div>
      <dl className={`mt-5 grid gap-x-4 gap-y-3 border-t border-sand/80 pt-4 ${featured ? 'sm:grid-cols-2' : ''}`}>{components.map(([field, label]) => <div key={field} className="min-w-0"><dt className="text-[9px] tracking-[.1em] text-stone-400">{label.toUpperCase()}</dt><dd className="mt-1 truncate text-[11px] text-ink" title={outfit[field] || ''}>{outfit[field] || 'Not specified'}</dd></div>)}</dl>
      {outfit.description && <div className="mt-5 border-t border-sand/80 pt-4"><button onClick={() => setExpanded(v => !v)} aria-expanded={expanded} className="focus-ring rounded-sm text-left text-[9px] font-semibold tracking-[.12em] text-stone-500 transition hover:text-olive">{expanded ? 'HIDE OUTFIT DESCRIPTION' : 'READ OUTFIT DESCRIPTION'}</button>{expanded && <p className="mt-3 text-xs leading-5 text-stone-600">{outfit.description}</p>}</div>}
      <div className="mt-5"><OutfitDetails outfit={outfit} /></div>
    </div>
  </article>
}
