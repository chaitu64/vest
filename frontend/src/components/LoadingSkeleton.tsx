export function LoadingSkeleton() {
  return <div aria-label="Loading outfit recommendations" aria-busy="true" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {[0, 1, 2, 3, 4].map(item => <div key={item} className="animate-pulse overflow-hidden rounded-sm border border-sand bg-white"><div className="aspect-[.92] bg-[#eeeae2]" /><div className="space-y-4 p-5"><div className="h-3 w-1/3 rounded bg-[#eeeae2]" /><div className="h-5 w-2/3 rounded bg-[#eeeae2]" /><div className="h-3 w-full rounded bg-[#eeeae2]" /><div className="h-10 rounded bg-[#eeeae2]" /></div></div>)}
  </div>
}
