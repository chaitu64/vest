import { Scissors } from 'lucide-react'
export function Footer() {
  return <footer className="border-t border-sand bg-[#f4f1eb]">
    <div className="mx-auto flex max-w-[1400px] flex-col gap-5 px-5 py-9 sm:flex-row sm:items-center sm:justify-between md:px-10">
      <a href="#home" className="flex items-center gap-2"><Scissors size={15} className="text-olive" /><span className="serif text-xl">atelier.</span></a>
      <p className="max-w-xl text-[10px] leading-5 text-stone-500">Recommendations are retrieved from a synthetic dataset with generated images. Profile similarity reflects shared input attributes; it is not a measure of accuracy or validated fashion suitability.</p>
      <span className="text-[10px] tracking-wide text-stone-400">A PERSONAL STYLE STUDY</span>
    </div>
  </footer>
}
