import { useState, useRef, useEffect } from 'react'
import { IconVault, IconPlus, IconUpload, IconLink, IconNote } from './Icons'

export default function Header({ count, onUpload, onAddLink, onAddNote }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (fn) => { setOpen(false); fn() }

  return (
    <header className="relative flex items-center justify-between px-4 py-3 border-b border-[#1e1e1e] bg-[#0d0d0d] flex-shrink-0">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <IconVault className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-100 leading-none">AssetVault</h1>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-none">
            {count} {count === 1 ? 'item' : 'items'} stored
          </p>
        </div>
      </div>

      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setOpen(o => !o)}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
        >
          <IconPlus className="w-3.5 h-3.5" />
          Add
        </button>

        {open && (
          <div className="absolute right-0 top-full mt-1.5 w-44 z-50 bg-[#1a1a1a] border border-[#2d2d2d] rounded-xl shadow-2xl overflow-hidden animate-fade-in py-1">
            <MenuItem onClick={() => pick(onUpload)} icon={<IconUpload className="w-4 h-4 text-indigo-400" />} label="Upload Files" hint="Images, PDFs, more" />
            <MenuItem onClick={() => pick(onAddLink)} icon={<IconLink className="w-4 h-4 text-sky-400" />} label="Save Link" hint="Store a URL" />
            <MenuItem onClick={() => pick(onAddNote)} icon={<IconNote className="w-4 h-4 text-emerald-400" />} label="New Note" hint="Text or code" />
          </div>
        )}
      </div>
    </header>
  )
}

function MenuItem({ onClick, icon, label, hint }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[#232323] transition-colors text-left"
    >
      <span className="w-8 h-8 rounded-lg bg-[#232323] flex items-center justify-center flex-shrink-0">{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-slate-200 leading-tight">{label}</span>
        <span className="block text-[10px] text-slate-500 leading-tight">{hint}</span>
      </span>
    </button>
  )
}
