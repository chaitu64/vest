import * as Select from '@radix-ui/react-select'
import { Check, ChevronDown, RotateCcw, Sparkles } from 'lucide-react'
import type { Field, Options, Preferences } from '../types/fashion'
import { humanize } from '../lib/utils'
import { Button } from './ui/button'

const groups: { title: string; note: string; fields: { key: Field; label: string; help: string }[] }[] = [
  { title: 'Personal Information', note: 'A few details to make your edit feel like you.', fields: [{ key: 'gender', label: 'Gender', help: 'Choose the profile category represented in the dataset.' }, { key: 'age_group', label: 'Age Group', help: 'Select the age range that best describes you.' }] },
  { title: 'Appearance', note: 'Your natural coloring helps shape a considered palette.', fields: [{ key: 'skin_tone', label: 'Skin Tone', help: 'Choose the closest available tone.' }, { key: 'undertone', label: 'Skin Undertone', help: 'Select your skin’s warm, cool, or neutral undertone.' }, { key: 'hair_color', label: 'Hair Color', help: 'Choose your natural or current hair color.' }, { key: 'eye_color', label: 'Eye Color', help: 'Select the closest eye color.' }] },
  { title: 'Fashion Preferences', note: 'Start with the kind of look you love most.', fields: [{ key: 'style_preference', label: 'Fashion Style', help: 'Pick a style direction to guide your outfit edit.' }] },
]

function FieldSelect({ field, label, help, values, value, onChange }: { field: Field; label: string; help: string; values: string[]; value: string; onChange: (field: Field, value: string) => void }) {
  const id = `select-${field}`
  return <div className="min-w-0">
    <label htmlFor={id} className="mb-2 block text-[12px] font-medium text-ink">{label}<span className="text-olive"> *</span></label>
    <Select.Root value={value} onValueChange={option => onChange(field, option)}>
      <Select.Trigger id={id} aria-describedby={`${id}-help`} className="focus-ring flex h-[49px] w-full items-center justify-between rounded-sm border border-sand bg-white px-4 text-left text-[13px] transition hover:border-[#c9c1b5] data-[placeholder]:text-stone-400">
        <Select.Value placeholder={`Select ${label.toLowerCase()}`} />
        <Select.Icon><ChevronDown size={16} className="text-stone-500" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal><Select.Content position="popper" sideOffset={5} className="z-[60] max-h-[300px] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-sm border border-sand bg-white shadow-lg" ><Select.Viewport className="p-1">{values.map(option => <Select.Item key={option} value={option} className="flex cursor-pointer select-none items-center justify-between rounded-sm px-3 py-2.5 text-[13px] outline-none hover:bg-ivory focus:bg-ivory data-[state=checked]:font-medium">
        <Select.ItemText>{humanize(option)}</Select.ItemText><Select.ItemIndicator><Check size={14} className="text-olive" /></Select.ItemIndicator>
      </Select.Item>)}</Select.Viewport></Select.Content></Select.Portal>
    </Select.Root>
    <p id={`${id}-help`} className="mt-2 text-[10px] leading-4 text-stone-500">{help}</p>
  </div>
}

export function PreferenceForm({ options, values, onChange, onSubmit, onReset, busy, ready, connectionStatus }: { options: Options | null; values: Preferences; onChange: (field: Field, value: string) => void; onSubmit: () => void; onReset: () => void; busy: boolean; ready: boolean; connectionStatus: 'connecting' | 'initializing' | 'ready' | 'error' }) {
  const complete = Object.values(values).every(Boolean)
  return <section id="discover" className="scroll-mt-24 border-b border-sand bg-[#fbfaf7]">
    <div className="mx-auto max-w-[1160px] px-5 py-20 md:px-10 md:py-24">
      <div className="mb-12 max-w-[580px]"><p className="mb-4 text-[10px] font-semibold tracking-[.2em] text-olive">A LITTLE ABOUT YOU</p><h2 className="serif text-4xl tracking-[-.035em] md:text-[48px]">Tell Us About Your Style</h2><p className="mt-4 text-[14px] leading-6 text-stone-600">Your details help us find the closest profiles in our collection and surface outfits worth exploring.</p></div>
      {!options ? <div role="status" className="rounded-sm border border-sand bg-white p-5 text-sm text-stone-600">{connectionStatus === 'connecting' ? 'Connecting to the recommendation engine…' : connectionStatus === 'initializing' ? 'The service is awake and loading the fashion dataset and recommendation model…' : 'The recommendation service needs attention. Retry after checking the service status.'}</div> : <>
        <div className="space-y-10">{groups.map(group => <div key={group.title} className="grid gap-6 border-t border-sand pt-6 md:grid-cols-[.75fr_1.25fr] md:gap-12">
          <div><h3 className="serif text-[22px]">{group.title}</h3><p className="mt-2 max-w-[280px] text-xs leading-5 text-stone-500">{group.note}</p></div>
          <div className={`grid gap-x-5 gap-y-5 ${group.fields.length > 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2'}`}>
            {group.fields.map(item => <FieldSelect key={item.key} field={item.key} label={item.label} help={item.help} values={options[item.key] ?? []} value={values[item.key]} onChange={onChange} />)}
          </div>
        </div>)}</div>
        <div className="mt-10 flex flex-col-reverse items-center justify-between gap-4 border-t border-sand pt-7 sm:flex-row">
          <Button variant="ghost" size="sm" type="button" onClick={onReset} className="rounded-sm px-1"><RotateCcw size={13} /> Reset Preferences</Button>
          <Button type="button" onClick={onSubmit} disabled={!complete || busy || !ready} className="min-h-[52px] w-full gap-3 disabled:bg-[#aaa9a3] sm:w-auto">
            <Sparkles size={15} /> {busy ? 'Finding your outfits…' : ready ? 'Discover My Outfits' : 'Recommendation engine starting'}
          </Button>
        </div>
        {options && <p className="mt-4 text-right text-[10px] text-stone-400">{Object.values(options).reduce((sum, list) => sum + list.length, 0)} supported choices drawn from the dataset</p>}
      </>}
    </div>
  </section>
}
