import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertCircle, ArrowRight, RotateCcw } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Hero } from '../components/Hero'
import { PreferenceForm } from '../components/PreferenceForm'
import { OutfitCard } from '../components/OutfitCard'
import { LoadingSkeleton } from '../components/LoadingSkeleton'
import { Footer } from '../components/Footer'
import { api } from '../services/api'
import type { Field, Options, Preferences, RecommendationResponse } from '../types/fashion'
import { humanize } from '../lib/utils'

const initial: Preferences = { gender: '', age_group: '', skin_tone: '', undertone: '', style_preference: '', hair_color: '', eye_color: '' }
const process: [string, string, string][] = [
  ['01', 'Tell us a little', 'Choose from the profile attributes and style preferences supported by the training dataset.'],
  ['02', 'Encode the profile', 'A one-hot encoder represents each selected value across seven categorical features.'],
  ['03', 'Find nearby profiles', 'Cosine distance compares your encoded profile with training records. KNN searches for the nearest neighbors.'],
  ['04', 'Explore your edit', 'We return up to five unique outfit combinations from those records, with the original record image and details.'],
]

export function Home() {
  const [options, setOptions] = useState<Options | null>(null)
  const [health, setHealth] = useState<{ ready: boolean; count: number; message?: string }>({ ready: false, count: 0 })
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'initializing' | 'ready' | 'error'>('connecting')
  const [preferences, setPreferences] = useState<Preferences>(initial)
  const [result, setResult] = useState<RecommendationResponse | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const state = await api.health()
      setHealth({ ready: state.status === 'ready', count: state.available_record_count, message: state.message })
      if (state.status === 'ready') {
        setOptions(await api.options())
        setError('')
        setConnectionStatus('ready')
      } else if (state.status === 'error') {
        setConnectionStatus('error')
        setError(state.message || 'The dataset could not be initialized. Check the Render service logs.')
      } else {
        setConnectionStatus('initializing')
        setError('')
      }
      return state.status
    } catch (err) {
      setHealth({ ready: false, count: 0 })
      setConnectionStatus('error')
      setError(err instanceof Error ? err.message : 'Could not connect to the recommendation service.')
      return 'unreachable'
    }
  }, [])

  const connect = useCallback(async () => {
    setConnectionStatus('connecting')
    for (let attempt = 0; attempt < 12; attempt += 1) {
      if (attempt > 0) await new Promise(resolve => window.setTimeout(resolve, 5_000))
      const status = await load()
      if (status === 'ready' || status === 'error') return
      setConnectionStatus('connecting')
    }
    setConnectionStatus('error')
    setError('The recommendation service is still initializing after 60 seconds. Check the Render service logs, then retry.')
  }, [load])

  useEffect(() => { void connect() }, [connect])

  const summary = useMemo(() => Object.entries(preferences).filter(([, value]) => value).map(([key, value]) => `${humanize(key)}: ${humanize(value)}`), [preferences])
  function update(field: Field, value: string) { setPreferences(current => ({ ...current, [field]: value })); setError('') }
  function reset() { setPreferences(initial); setResult(null); setError(''); window.location.hash = 'discover' }
  async function discover() {
    if (!Object.values(preferences).every(Boolean)) return
    setBusy(true); setError(''); setResult(null)
    try { setResult(await api.recommend(preferences)); window.setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80) }
    catch (err) { setError(err instanceof Error ? err.message : 'Recommendations could not be generated. Please try again.') }
    finally { setBusy(false) }
  }

  return <div className="min-h-screen overflow-x-hidden bg-ivory text-ink">
    <Navbar /><main><Hero />
      <PreferenceForm options={options} values={preferences} onChange={update} onSubmit={discover} onReset={reset} busy={busy} ready={health.ready} connectionStatus={connectionStatus} />
      {(busy || result || error) && <section id="results" aria-live="polite" className="scroll-mt-24 bg-ivory">
        <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-24">
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-sand pb-7 sm:flex-row sm:items-end"><div><p className="mb-3 text-[10px] font-semibold tracking-[.2em] text-olive">A PERSONAL EDIT</p><h2 className="serif text-4xl tracking-[-.035em] md:text-5xl">Curated For You</h2>{summary.length > 0 && <p className="mt-4 max-w-3xl text-xs leading-6 text-stone-500">{summary.join(' · ')}</p>}</div>{result && <p className="text-xs text-stone-500">{result.count} {result.count === 1 ? 'outfit' : 'outfits'} from {health.count.toLocaleString()} training records</p>}</div>
          {busy && <><p className="mb-6 text-xs text-stone-500">Comparing your profile with the training collection…</p><LoadingSkeleton /></>}
          {!busy && error && <div role="alert" className="flex flex-col items-start gap-4 border border-[#dac9bc] bg-white p-6 sm:flex-row sm:items-center"><AlertCircle size={18} className="shrink-0 text-[#9a6047]" /><div className="flex-1"><h3 className="serif text-xl">We couldn’t complete your edit</h3><p className="mt-2 text-xs leading-5 text-stone-600">{error}</p></div><button onClick={() => health.ready ? discover() : void connect()} className="focus-ring inline-flex items-center gap-2 rounded-full border border-sand px-5 py-3 text-xs transition hover:border-olive hover:text-olive">Try again <RotateCcw size={13} /></button></div>}
          {!busy && result && result.count === 0 && <div className="border border-sand bg-white px-6 py-12 text-center"><h3 className="serif text-2xl">No unique looks found</h3><p className="mt-2 text-xs text-stone-500">Try another combination of preferences to explore the collection.</p></div>}
          {!busy && result && result.count > 0 && <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">{result.recommendations.map((outfit, index) => <OutfitCard key={outfit.outfit_id} outfit={outfit} featured={index === 0} />)}</div>}
        </div>
      </section>}

      <section id="how-it-works" className="scroll-mt-20 border-y border-sand bg-[#f3f1eb]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 md:px-10 md:py-24">
          <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><p className="mb-4 text-[10px] font-semibold tracking-[.2em] text-olive">THE METHOD, MADE SIMPLE</p><h2 className="serif text-4xl tracking-[-.035em] md:text-5xl">How It Works</h2></div><p className="max-w-[410px] text-xs leading-6 text-stone-600">A transparent, local recommendation pipeline using classical machine learning and a real training dataset.</p></div>
          <div className="grid border-y border-sand sm:grid-cols-2 xl:grid-cols-4">{process.map(([number, title, description], index) => <article key={number} className={`py-7 sm:px-6 ${index % 2 ? 'sm:border-l border-sand' : ''} ${index > 1 ? 'xl:border-t-0 border-t border-sand xl:border-l' : ''} ${index === 0 ? 'sm:pl-0' : ''}`}><span className="serif text-xl text-olive">{number}</span><h3 className="serif mt-5 text-[22px]">{title}</h3><p className="mt-3 max-w-[250px] text-xs leading-5 text-stone-600">{description}</p></article>)}</div>
          <div className="mt-8 flex gap-3 border-l-2 border-olive pl-4"><p className="max-w-4xl text-[11px] leading-5 text-stone-500"><strong className="font-semibold text-ink">About the data.</strong> The Fashion Stylist Multimodal v2 dataset contains synthetic outfit recommendations and generated images. Similarity is calculated from matching profile fields; it does not represent scientific validation, outfit suitability, model accuracy, or confidence.</p></div>
        </div>
      </section>
      <section className="bg-ivory"><div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-6 px-5 py-16 md:flex-row md:items-center md:px-10"><div><p className="text-[10px] font-semibold tracking-[.2em] text-olive">YOUR NEXT FAVORITE LOOK</p><h2 className="serif mt-3 text-3xl">A little more you, in every detail.</h2></div><a href="#discover" className="focus-ring inline-flex items-center gap-3 rounded-full border border-ink px-6 py-3 text-xs transition hover:bg-ink hover:text-white">Build your edit <ArrowRight size={14} /></a></div></section>
    </main><Footer />
  </div>
}
