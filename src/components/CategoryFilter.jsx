import { CATEGORIES } from '../utils/fileUtils'

const ALL_TABS = [
  { id: 'all',       label: 'All' },
  { id: 'favorites', label: 'Starred' },
  { id: 'links',     label: 'Links' },
  { id: 'notes',     label: 'Notes' },
  ...CATEGORIES,
]

export default function CategoryFilter({ value, onChange, assets }) {
  const counts = assets.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] ?? 0) + 1
    return acc
  }, {})
  counts.all = assets.length
  counts.favorites = assets.filter(a => a.favorite).length
  counts.links = assets.filter(a => a.kind === 'link').length
  counts.notes = assets.filter(a => a.kind === 'note').length

  return (
    <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
      {ALL_TABS.map((tab) => {
        const active = value === tab.id
        const count = counts[tab.id] ?? 0
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex-shrink-0 ${
              active
                ? 'bg-indigo-600 text-white'
                : 'bg-[#1a1a1a] text-slate-400 hover:text-slate-200 hover:bg-[#222] border border-[#2a2a2a]'
            }`}
          >
            {tab.label}
            {count > 0 && (
              <span className={`text-[10px] px-1 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-[#2a2a2a] text-slate-500'}`}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
