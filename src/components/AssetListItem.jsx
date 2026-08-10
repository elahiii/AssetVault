import { isImage, formatSize, formatDate, getCategoryColor, getFileTypeLabel, canCopy, hostnameOf } from '../utils/fileUtils'
import {
  IconDownload, IconExternal, IconTrash, IconStar, IconStarFilled,
  IconFile, IconPhoto, IconCopy, IconNote, IconPencil, IconGlobe,
} from './Icons'

export default function AssetListItem({ asset, onDelete, onToggleFavorite, onDownload, onOpenInTab, onCopy, onEdit }) {
  const kind = asset.kind || 'file'
  const img = kind === 'file' && isImage(asset.fileType)
  const copyable = canCopy(asset)

  return (
    <div className="group flex items-center gap-3 bg-[#161616] border border-[#222] rounded-xl px-3 py-2.5 hover:border-[#333] transition-all duration-150">
      {/* Thumbnail */}
      <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#1e1e1e] border border-[#2a2a2a] flex-shrink-0 flex items-center justify-center">
        {kind === 'link' ? (
          <IconGlobe className="w-4 h-4 text-sky-400" />
        ) : kind === 'note' ? (
          <IconNote className="w-4 h-4 text-emerald-400" />
        ) : img && asset.thumbnail ? (
          <img src={asset.thumbnail} alt="" className="w-full h-full object-cover" draggable={false} />
        ) : (
          <div className="flex flex-col items-center gap-0.5">
            {img ? <IconPhoto className="w-4 h-4 text-slate-600" /> : <IconFile className="w-4 h-4 text-slate-600" />}
            <span className="text-[7px] font-bold text-slate-700">{getFileTypeLabel(asset.fileType)}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-medium text-slate-200 truncate">{asset.name}</p>
          {asset.favorite && <IconStarFilled className="w-2.5 h-2.5 text-amber-400 flex-shrink-0" />}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={`text-[9px] font-semibold px-1.5 py-px rounded-full ${badgeClass(kind, asset.category)}`}>
            {badgeLabel(kind, asset.category)}
          </span>
          <span className="text-[10px] text-slate-600 truncate">
            {kind === 'link' ? hostnameOf(asset.url) : formatSize(asset.fileSize)}
          </span>
          <span className="text-[10px] text-slate-700 flex-shrink-0">{formatDate(asset.uploadDate)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0">
        {copyable && (
          <IconBtn onClick={() => onCopy(asset.id)} title="Copy">
            <IconCopy className="w-3.5 h-3.5" />
          </IconBtn>
        )}
        {kind === 'link' && (
          <IconBtn onClick={() => onOpenInTab(asset.id)} title="Open link">
            <IconExternal className="w-3.5 h-3.5" />
          </IconBtn>
        )}
        {kind === 'file' && (
          <>
            <IconBtn onClick={() => onDownload(asset.id)} title="Download">
              <IconDownload className="w-3.5 h-3.5" />
            </IconBtn>
            <IconBtn onClick={() => onOpenInTab(asset.id)} title="Open in tab">
              <IconExternal className="w-3.5 h-3.5" />
            </IconBtn>
          </>
        )}
        {(kind === 'note' || kind === 'link') && (
          <IconBtn onClick={() => onEdit(asset)} title="Edit">
            <IconPencil className="w-3.5 h-3.5" />
          </IconBtn>
        )}
        <IconBtn onClick={() => onToggleFavorite(asset.id)} title={asset.favorite ? 'Unstar' : 'Star'}>
          {asset.favorite
            ? <IconStarFilled className="w-3.5 h-3.5 text-amber-400" />
            : <IconStar className="w-3.5 h-3.5" />}
        </IconBtn>
        <IconBtn onClick={() => onDelete(asset.id)} title="Delete" danger>
          <IconTrash className="w-3.5 h-3.5" />
        </IconBtn>
      </div>
    </div>
  )
}

function badgeLabel(kind, category) {
  if (kind === 'link') return 'link'
  if (kind === 'note') return 'note'
  return category
}

function badgeClass(kind, category) {
  if (kind === 'link') return 'text-sky-400 bg-sky-500/10'
  if (kind === 'note') return 'text-emerald-400 bg-emerald-500/10'
  return getCategoryColor(category)
}

function IconBtn({ onClick, title, danger, children }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick() }}
      title={title}
      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
        danger
          ? 'text-slate-500 hover:text-red-400 hover:bg-red-500/10'
          : 'text-slate-500 hover:text-slate-200 hover:bg-[#252525]'
      }`}
    >
      {children}
    </button>
  )
}
