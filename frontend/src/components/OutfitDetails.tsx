import * as Dialog from '@radix-ui/react-dialog'
import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { api } from '../services/api'
import type { Field, Outfit } from '../types/fashion'
import { humanize } from '../lib/utils'
import { ColorPalette } from './ColorPalette'

type ComponentKey = 'topwear' | 'bottomwear' | 'footwear' | 'accessories'
const componentLabels: [ComponentKey, string][] = [['topwear', 'Topwear'], ['bottomwear', 'Bottomwear'], ['footwear', 'Footwear'], ['accessories', 'Accessories']]
const attributeLabels: Record<Field, string> = { gender: 'Gender', age_group: 'Age group', skin_tone: 'Skin tone', undertone: 'Undertone', style_preference: 'Fashion style', hair_color: 'Hair color', eye_color: 'Eye color' }

export function OutfitDetails({ outfit }: { outfit: Outfit }) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger asChild><button className="focus-ring inline-flex w-full items-center justify-center gap-2 border-t border-sand pt-4 text-[11px] font-medium tracking-wide transition hover:text-olive">View Outfit Details <span aria-hidden="true">↗</span></button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-[#201e1b]/55 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in" />
      <Dialog.Content aria-describedby="outfit-detail-description" className="fixed left-1/2 top-1/2 z-[51] max-h-[92vh] w-[calc(100%-24px)] max-w-[980px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-ivory shadow-2xl focus:outline-none sm:w-[calc(100%-48px)]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-sand bg-ivory/95 px-5 py-4 backdrop-blur sm:px-7">
          <Dialog.Title className="serif text-xl">The complete look <span className="ml-2 font-sans text-[10px] tracking-[.12em] text-stone-500">LOOK {String(outfit.rank).padStart(2, '0')}</span></Dialog.Title>
          <Dialog.Close aria-label="Close outfit details" className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-sand bg-white text-stone-600 transition hover:text-ink"><X size={16} /></Dialog.Close>
        </div>
        <div className="grid md:grid-cols-[.95fr_1.05fr]">
          <div className="relative min-h-[360px] bg-[#ebe6de] md:min-h-full">
            {!failed && outfit.image_available ? <img src={api.imageUrl(outfit.image_url)} alt={`Look ${outfit.rank}: ${outfit.description || 'Recommended outfit'}`} className="absolute inset-0 h-full w-full object-cover" onError={() => setFailed(true)} /> : <div className="absolute inset-0 grid place-items-center px-8 text-center text-xs text-stone-500">The original dataset image is unavailable for this outfit.</div>}
          </div>
          <div className="p-5 sm:p-8 md:p-10">
            <p className="text-[10px] font-semibold tracking-[.18em] text-olive">PROFILE SIMILARITY <strong className="ml-1 font-sans text-ink">{outfit.profile_similarity.toFixed(0)}%</strong></p>
            <h2 id="outfit-detail-description" className="serif mt-3 text-3xl">{humanize(outfit.style_preference || 'Curated look')}</h2>
            <p className="mt-4 text-sm leading-6 text-stone-600">{outfit.description || 'No description was provided for this dataset record.'}</p>
            <div className="mt-7 border-y border-sand py-5">
              <h3 className="mb-4 text-[10px] font-semibold tracking-[.16em] text-stone-500">THE PIECES</h3>
              <dl className="space-y-3">{componentLabels.map(([field, label]) => <div key={field} className="grid grid-cols-[100px_1fr] gap-3 text-xs"><dt className="text-stone-500">{label}</dt><dd className="text-ink">{outfit[field] || 'Not specified'}</dd></div>)}</dl>
            </div>
            <div className="mt-6"><h3 className="mb-3 text-[10px] font-semibold tracking-[.16em] text-stone-500">RECOMMENDED COLORS</h3><ColorPalette value={outfit.recommended_colors} />
              <p className="mt-3 text-[11px] text-stone-500">Primary: {outfit.primary_color || '—'} <span className="mx-2 text-sand">|</span> Secondary: {outfit.secondary_color || '—'}</p></div>
            <div className="mt-7 grid gap-5 border-t border-sand pt-5 sm:grid-cols-2">
              <div><h3 className="mb-3 text-[10px] font-semibold tracking-[.13em] text-stone-500">MATCHED PREFERENCES</h3><ul className="space-y-2">{outfit.matched_attributes.map(attribute => <li key={attribute} className="flex items-center gap-2 text-[11px]"><Check size={13} className="text-olive" />{attributeLabels[attribute]}: {humanize(outfit.attributes?.[attribute] || '')}</li>)}</ul>{!outfit.matched_attributes.length && <p className="text-xs text-stone-400">None</p>}</div>
              <div><h3 className="mb-3 text-[10px] font-semibold tracking-[.13em] text-stone-500">OTHER PROFILE DETAILS</h3><ul className="space-y-2">{outfit.unmatched_attributes.map(attribute => <li key={attribute} className="text-[11px] text-stone-500">{attributeLabels[attribute]}: {humanize(outfit.attributes?.[attribute] || 'Different')}</li>)}</ul>{!outfit.unmatched_attributes.length && <p className="text-xs text-stone-400">All profile details match</p>}</div>
            </div>
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
