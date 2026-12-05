const colors: Record<string, string> = {
  black: '#252525', white: '#f4f1eb', ivory: '#eee9dc', cream: '#e9e1ce', beige: '#d6c5a5', camel: '#b68b62',
  brown: '#765744', rust: '#a94e32', terracotta: '#bd6549', brick: '#9c3f34', red: '#aa3940', pink: '#d995a6',
  'hot pink': '#d84a91', mauve: '#ae899f', purple: '#795c8d', plum: '#684267', blue: '#4f78a6', 'sky blue': '#89b6cf',
  teal: '#337f7d', olive: '#737d60', green: '#5c7557', 'forest green': '#3d5945', mustard: '#c49a3a', yellow: '#d5b64d',
  orange: '#cf7a38', gray: '#96958f', silver: '#b9bec2', gold: '#c39a48', fuchsia: '#bf397b', lime: '#9da841',
  'deep olive': '#545b3e', 'dusty rose': '#c48c91', 'light gray': '#c1c0bc', 'bright teal': '#25999a', 'royal blue': '#3d5f9e',
  'electric blue': '#4868d6', 'deep teal': '#225d61', 'soft mauve': '#ac8ea4', forest: '#3d5945', 'warm brown': '#765744',
  'rich jewel tones': '#563a6e', 'deep jewel tones': '#563a6e', copper: '#ab6847', 'cool red': '#a73442',
  'vivid purple': '#814d91', 'bold yellow': '#d5b64d', 'bright pink': '#dc5c9c', 'bright white': '#f8f7f2',
  'stark white': '#f8f7f2', 'ice white': '#eff5f6', 'light grey': '#c1c0bc', 'dark gray': '#55565a',
  'vibrant green': '#4a8b55', 'bold blue': '#4168a6',
}

function hexFor(name: string) {
  const normalized = name.trim().toLowerCase()
  if (colors[normalized]) return colors[normalized]
  const match = Object.keys(colors).sort((a, b) => b.length - a.length).find(key => normalized.includes(key))
  return match ? colors[match] : '#96958f'
}

export function ColorPalette({ value }: { value?: string | null }) {
  const names = value?.split(',').map(color => color.trim()).filter(Boolean) ?? []
  if (!names.length) return <p className="text-xs text-stone-400">No palette supplied</p>
  return <div className="flex flex-wrap items-center gap-2" aria-label={`Recommended colors: ${names.join(', ')}`}>
    {names.map((name, index) => <span key={`${name}-${index}`} title={name} className="h-5 w-5 rounded-full border border-black/10 shadow-sm" style={{ backgroundColor: hexFor(name) }} />)}
    <span className="ml-1 text-[11px] text-stone-500">{names.slice(0, 3).join(' · ')}{names.length > 3 ? ` +${names.length - 3}` : ''}</span>
  </div>
}
