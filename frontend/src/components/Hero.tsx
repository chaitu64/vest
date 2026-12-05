import { ArrowDown, ArrowUpRight } from 'lucide-react'

export function Hero() {
  return <section id="home" className="relative overflow-hidden border-b border-sand/70">
    <div className="mx-auto grid min-h-[560px] max-w-[1400px] items-center gap-10 px-5 py-14 md:min-h-[620px] md:grid-cols-[1.05fr_.95fr] md:px-10 md:py-16">
      <div className="relative z-10 max-w-[630px]">
        <p className="mb-7 flex items-center gap-3 text-[10px] font-semibold tracking-[.22em] text-olive"><span className="h-px w-8 bg-olive" /> PERSONALIZED FASHION RECOMMENDATIONS</p>
        <h1 className="serif text-[clamp(3.4rem,7vw,6.5rem)] leading-[.98] tracking-[-.055em]">Discover Your<br /><em className="font-normal text-olive">Signature Style.</em></h1>
        <p className="mt-7 max-w-[425px] text-[15px] leading-7 text-stone-600">A more personal way to get dressed. Share a little about your coloring and taste, and explore outfits selected for your profile.</p>
        <a href="#discover" className="focus-ring mt-9 inline-flex items-center gap-5 rounded-full bg-ink px-7 py-4 text-[12px] font-medium tracking-wide text-white transition hover:bg-olive">Find My Style <ArrowUpRight size={16} /></a>
        <p className="mt-9 flex items-center gap-2 text-[11px] text-stone-500"><ArrowDown size={13} /> A considered edit, made for you</p>
      </div>
      <div className="relative mx-auto w-full max-w-[550px]">
        <div className="absolute -right-2 top-6 h-[85%] w-[82%] border border-[#d9d0c3] md:right-0" />
        <div className="relative aspect-[.88] overflow-hidden bg-[#e8e1d6]">
          <img src="/editorial-look.svg" alt="Editorial illustration of a model in an olive ensemble" className="h-full w-full object-cover" />
          <div className="absolute bottom-5 left-5 bg-white/90 px-4 py-3 backdrop-blur-sm"><span className="block text-[9px] tracking-[.18em] text-stone-500">THE ART OF DRESSING</span><span className="serif mt-1 block text-[19px]">Thoughtfully, you.</span></div>
        </div>
        <div className="absolute -left-4 top-[27%] hidden -rotate-90 text-[9px] tracking-[.2em] text-stone-500 md:block">PERSONAL STYLE, REIMAGINED</div>
      </div>
    </div>
    <div className="absolute -right-32 top-20 -z-10 h-80 w-80 rounded-full bg-[#e6e9df]/40 blur-3xl" />
  </section>
}
