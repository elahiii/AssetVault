import { useState, useMemo } from 'react'
import Header from './Header'
import SearchBar from './SearchBar'
import CategoryFilter from './CategoryFilter'
import AssetCard from './AssetCard'
import AssetListItem from './AssetListItem'
import EmptyState from './EmptyState'
import { IconGrid, IconList, IconPhoto, IconFile, IconGlobe, IconNote } from './Icons'
import { isImage, formatSize } from '../utils/fileUtils'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'name',   label: 'Name A-Z' },
  { value: 'size',   label: 'Largest' },
]

export default function Dashboard({
  assets, loading, onUpload, onAddLink, onAddNote,
  onDelete, onToggleFavorite, onDownload, onOpenInTab, onCopy, onEdit,
}) {
  const [search, setSearch]     = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort]         = useState('newest')
  const [view, setView]         = useState('grid')

  const filtered = useMemo(() => {
    let result = [...assets]
    if (category === 'favorites') result = result.filter(a => a.favorite)
    else if (category === 'links') result = result.filter(a => a.kind === 'link')
    else if (category === 'notes') result = result.filter(a => a.kind === 'note')
    else if (category !== 'all') result = result.filter(a => a.category === category)

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(a =>
        a.name.toLowerCase().includes(q) ||
        (a.kind === 'link' && (a.url || '').toLowerCase().includes(q)) ||
        (a.kind === 'note' && (a.content || '').toLowerCase().includes(q))
      )
    }

    if (sort === 'newest') result.sort((a, b) => b.uploadDate - a.uploadDate)
    else if (sort === 'oldest') result.sort((a, b) => a.uploadDate - b.uploadDate)
    else if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'size') result.sort((a, b) => (b.fileSize || 0) - (a.fileSize || 0))
    return result
  }, [assets, category, search, sort])

  const recent = useMemo(
    () => [...assets].sort((a, b) => b.uploadDate - a.uploadDate).slice(0, 5),
    [assets]
  )

  const showRecent = !loading && assets.length > 0 && !search && category === 'all'

  const handlers = { onDelete, onToggleFavorite, onDownload, onOpenInTab, onCopy, onEdit }

  return (
    <div className="flex flex-col h-full">
      <Header count={assets.length} onUpload={onUpload} onAddLink={onAddLink} onAddNote={onAddNote} />

      <div className="flex-1 overflow-y-auto">
        {/* Recent strip */}
        {showRecent && (
          <div className="px-3 pt-3">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Recent</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
              {recent.map((a) => (
                <RecentThumb key={a.id} asset={a} onDownload={onDownload} onOpenInTab={onOpenInTab} onCopy={onCopy} />
              ))}
            </div>
          </div>
        )}

        {/* Search + view controls */}
        <div className="px-3 pt-3 pb-2 space-y-2">
          <div className="flex items-center gap-2">
            <SearchBar value={search} onChange={setSearch} />
            <div className="flex bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden flex-shrink-0">
              <ViewBtn active={view === 'grid'} onClick={() => setView('grid')}>
                <IconGrid className="w-3.5 h-3.5" />
              </ViewBtn>
              <ViewBtn active={view === 'list'} onClick={() => setView('list')}>
                <IconList className="w-3.5 h-3.5" />
              </ViewBtn>
            </div>
          </div>

          <CategoryFilter value={category} onChange={setCategory} assets={assets} />

          {filtered.length > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-600">
                {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="text-[10px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-2 py-1 text-slate-400 cursor-pointer outline-none focus:border-indigo-500/40"
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Item area */}
        <div className="px-3 pb-4">
          {loading ? (
            <SkeletonGrid />
          ) : filtered.length === 0 ? (
            <EmptyState search={search} category={category} onUpload={onUpload} />
          ) : view === 'grid' ? (
            <div className="grid grid-cols-3 gap-2">
              {filtered.map(a => <AssetCard key={a.id} asset={a} {...handlers} />)}
            </div>
          ) : (
            <div className="space-y-1.5">
              {filtered.map(a => <AssetListItem key={a.id} asset={a} {...handlers} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ViewBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-2 transition-colors ${
        active ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
      }`}
    >
      {children}
    </button>
  )
}

function RecentThumb({ asset, onDownload, onOpenInTab, onCopy }) {
  const kind = asset.kind || 'file'
  const img = kind === 'file' && isImage(asset.fileType)

  const action =
    kind === 'link' ? () => onOpenInTab(asset.id)
    : kind === 'note' ? () => onCopy(asset.id)
    : () => onDownload(asset.id)

  const title =
    kind === 'link' ? `${asset.name} · open`
    : kind === 'note' ? `${asset.name} · copy`
    : `${asset.name} · ${formatSize(asset.fileSize)}`

  return (
    <button
      onClick={action}
      title={title}
      className="w-14 h-14 rounded-xl overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a] hover:border-indigo-500/40 flex-shrink-0 flex items-center justify-center transition-all"
    >
      {kind === 'link' ? (
        <IconGlobe className="w-5 h-5 text-sky-400" />
      ) : kind === 'note' ? (
        <IconNote className="w-5 h-5 text-emerald-400" />
      ) : img && asset.thumbnail ? (
        <img src={asset.thumbnail} alt="" className="w-full h-full object-cover" draggable={false} />
      ) : img ? (
        <IconPhoto className="w-5 h-5 text-slate-600" />
      ) : (
        <IconFile className="w-5 h-5 text-slate-600" />
      )}
    </button>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-3 gap-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="aspect-square rounded-xl bg-[#161616] animate-pulse" />
      ))}
    </div>
  )
}
