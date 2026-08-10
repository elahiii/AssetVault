import { IconUpload, IconSearch, IconGlobe, IconNote } from './Icons'

export default function EmptyState({ search, category, onUpload }) {
  // Dedicated empty states for the Links / Notes tabs (no search active).
  if (!search && category === 'links') {
    return (
      <Centered icon={<IconGlobe className="w-5 h-5 text-sky-400" />} tint="bg-sky-500/10 border-sky-500/20"
        title="No links saved" subtitle="Use Add → Save Link to store a URL" />
    )
  }
  if (!search && category === 'notes') {
    return (
      <Centered icon={<IconNote className="w-5 h-5 text-emerald-400" />} tint="bg-emerald-500/10 border-emerald-500/20"
        title="No notes yet" subtitle="Use Add → New Note to jot text or code" />
    )
  }

  const isFiltered = search || category !== 'all'
  if (isFiltered) {
    return (
      <Centered icon={<IconSearch className="w-5 h-5 text-slate-600" />} tint="bg-[#1a1a1a] border-[#2a2a2a]"
        title="No results found" subtitle="Try a different search or category" />
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-4">
        <IconUpload className="w-6 h-6 text-indigo-400" />
      </div>
      <p className="text-sm font-semibold text-slate-300">No items yet</p>
      <p className="text-xs text-slate-600 mt-1 mb-4">Add a file, link, or note to get started</p>
      <button
        onClick={onUpload}
        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
      >
        Upload Asset
      </button>
    </div>
  )
}

function Centered({ icon, tint, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-3 ${tint}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-slate-400">{title}</p>
      <p className="text-xs text-slate-600 mt-1">{subtitle}</p>
    </div>
  )
}
