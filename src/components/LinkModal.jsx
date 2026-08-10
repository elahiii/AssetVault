import { useState } from 'react'
import { isValidUrl, normalizeUrl, hostnameOf } from '../utils/fileUtils'
import { IconX, IconLink } from './Icons'

export default function LinkModal({ onSave, onClose, onToast, editing }) {
  const [url, setUrl]     = useState(editing?.url ?? '')
  const [title, setTitle] = useState(editing?.name ?? '')
  const [saving, setSaving] = useState(false)

  const valid = isValidUrl(url)

  const handleSave = async () => {
    if (!valid || saving) return
    setSaving(true)
    const clean = normalizeUrl(url)
    const name = title.trim() || hostnameOf(clean)
    try {
      if (editing) {
        await onSave({ ...editing, url: clean, name })
      } else {
        await onSave({
          id: crypto.randomUUID(),
          kind: 'link',
          name,
          url: clean,
          category: 'links',
          uploadDate: Date.now(),
          favorite: false,
        })
      }
    } catch (err) {
      onToast('Failed to save link: ' + err.message, 'error')
      setSaving(false)
    }
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#0d0d0d] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e1e1e] flex-shrink-0">
        <h2 className="text-sm font-semibold text-slate-100">{editing ? 'Edit Link' : 'Save Link'}</h2>
        <button
          onClick={onClose}
          disabled={saving}
          className="w-7 h-7 rounded-lg hover:bg-[#1e1e1e] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors disabled:opacity-40"
        >
          <IconX className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex flex-col items-center py-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-600/10 border border-sky-500/20 flex items-center justify-center">
            <IconLink className="w-5 h-5 text-sky-400" />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400 mb-2">URL</p>
          <input
            type="text"
            value={url}
            autoFocus
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
            placeholder="https://example.com"
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20 transition-all"
          />
          {url && !valid && (
            <p className="text-[10px] text-red-400 mt-1.5">Enter a valid URL</p>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400 mb-2">
            Title <span className="text-slate-600 font-normal">(optional)</span>
          </p>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
            placeholder={valid ? hostnameOf(url) : 'My reference link'}
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20 transition-all"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex gap-3 px-4 py-3 border-t border-[#1e1e1e] flex-shrink-0">
        <button
          onClick={onClose}
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-400 bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] transition-colors disabled:opacity-40"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!valid || saving}
          className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1.5"
        >
          <IconLink className="w-3.5 h-3.5" />
          {editing ? 'Save Changes' : 'Save Link'}
        </button>
      </div>
    </div>
  )
}
