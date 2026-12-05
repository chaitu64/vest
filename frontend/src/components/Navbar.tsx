import { Scissors } from 'lucide-react'

const links = [{ href: '#home', label: 'Home' }, { href: '#discover', label: 'Discover' }, { href: '#how-it-works', label: 'How It Works' }]
export function Navbar() {
  return <header className="sticky top-0 z-40 border-b border-sand/80 bg-ivory/95 backdrop-blur">
    <nav aria-label="Main navigation" className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 md:px-10">
      <a href="#home" className="focus-ring flex items-center gap-2.5 rounded-sm" aria-label="Atelier home">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-olive text-white"><Scissors size={17} strokeWidth={1.5} /></span>
        <span className="serif text-[25px] tracking-[.02em]">atelier<span className="text-olive">.</span></span>
      </a>
      <div className="hidden items-center gap-9 md:flex">{links.map(link => <a key={link.href} href={link.href} className="focus-ring rounded-sm text-[13px] text-stone-600 transition-colors hover:text-ink">{link.label}</a>)}</div>
      <a href="#discover" className="focus-ring rounded-full border border-sand px-4 py-2 text-[12px] font-medium transition hover:border-olive hover:text-olive md:px-5">Find your style <span aria-hidden="true">↗</span></a>
    </nav>
    <div className="flex justify-center gap-7 border-t border-sand/60 py-2.5 md:hidden">{links.map(link => <a key={link.href} href={link.href} className="text-[11px] text-stone-600">{link.label}</a>)}</div>
  </header>
}
