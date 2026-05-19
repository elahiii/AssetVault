import { IconUpload, IconSearch } from './Icons'

export default function EmptyState({ search, category, onUpload }) {
  const isFiltered = search || category !== 'all'

  if (isFiltered) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center mb-3">
          <IconSearch className="w-5 h-5 text-slate-600" />
        </div>
        <p className="text-sm font-medium text-slate-400">No results found</p>
        <p className="text-xs text-slate-600 mt-1">Try a different search or category</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-4">
        <IconUpload className="w-6 h-6 text-indigo-400" />
      </div>
      <p className="text-sm font-semibold text-slate-300">No assets yet</p>
      <p className="text-xs text-slate-600 mt-1 mb-4">Upload your first asset to get started</p>
      <button
        onClick={onUpload}
        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
      >
        Upload Asset
      </button>
    </div>
  )
}
