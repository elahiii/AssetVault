import { isImage, formatSize, getCategoryColor, getFileTypeLabel } from '../utils/fileUtils'
import { IconDownload, IconExternal, IconTrash, IconStar, IconStarFilled, IconFile, IconPhoto } from './Icons'

export default function AssetCard({ asset, onDelete, onToggleFavorite, onDownload, onOpenInTab }) {
  const img = isImage(asset.fileType)

  return (
    <div className="group relative bg-[#161616] border border-[#222] rounded-xl overflow-hidden hover:border-[#333] transition-all duration-150">
      {/* Thumbnail */}
      <div className="aspect-square relative overflow-hidden bg-[#1a1a1a]">
        {img && asset.thumbnail ? (
          <img
            src={asset.thumbnail}
            alt={asset.name}
            className="w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5">
            {img
              ? <IconPhoto className="w-8 h-8 text-slate-600" />
              : <IconFile className="w-8 h-8 text-slate-600" />
            }
            <span className="text-[9px] font-bold text-slate-600 tracking-wider">
              {getFileTypeLabel(asset.fileType)}
            </span>
          </div>
        )}

        {/* Hover action overlay */}
        <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center gap-1.5">
          <ActionBtn onClick={() => onDownload(asset.id)} title="Download">
            <IconDownload className="w-3.5 h-3.5" />
          </ActionBtn>
          <ActionBtn onClick={() => onOpenInTab(asset.id)} title="Open in tab">
            <IconExternal className="w-3.5 h-3.5" />
          </ActionBtn>
          <ActionBtn onClick={() => onToggleFavorite(asset.id)} title={asset.favorite ? 'Unstar' : 'Star'}>
            {asset.favorite
              ? <IconStarFilled className="w-3.5 h-3.5 text-amber-400" />
              : <IconStar className="w-3.5 h-3.5" />
            }
          </ActionBtn>
          <ActionBtn onClick={() => onDelete(asset.id)} title="Delete" danger>
            <IconTrash className="w-3.5 h-3.5" />
          </ActionBtn>
        </div>

        {/* Favorite badge */}
        {asset.favorite && (
          <div className="absolute top-1.5 right-1.5 pointer-events-none">
            <IconStarFilled className="w-3 h-3 text-amber-400 drop-shadow-sm" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-2 py-1.5">
        <p className="text-[11px] font-medium text-slate-300 truncate leading-tight" title={asset.name}>
          {asset.name}
        </p>
        <div className="flex items-center justify-between mt-0.5">
          <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${getCategoryColor(asset.category)}`}>
            {asset.category}
          </span>
          <span className="text-[9px] text-slate-600">{formatSize(asset.fileSize)}</span>
        </div>
      </div>
    </div>
  )
}

function ActionBtn({ onClick, title, danger, children }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick() }}
      title={title}
      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
        danger
          ? 'bg-red-600/80 hover:bg-red-600 text-white'
          : 'bg-white/10 hover:bg-white/20 text-slate-200'
      }`}
    >
      {children}
    </button>
  )
}
