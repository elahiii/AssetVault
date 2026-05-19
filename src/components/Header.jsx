import { IconVault, IconPlus } from './Icons'

export default function Header({ count, onUpload }) {
  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-[#1e1e1e] bg-[#0d0d0d] flex-shrink-0">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <IconVault className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-100 leading-none">AssetVault</h1>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-none">
            {count} {count === 1 ? 'asset' : 'assets'} stored
          </p>
        </div>
      </div>
      <button
        onClick={onUpload}
        className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
      >
        <IconPlus className="w-3.5 h-3.5" />
        Upload
      </button>
    </header>
  )
}
