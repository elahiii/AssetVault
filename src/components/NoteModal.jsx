import { useState } from 'react'
import { bytesOfText } from '../utils/fileUtils'
import { IconX, IconNote } from './Icons'

export default function NoteModal({ onSave, onClose, onToast, editing }) {
  const [title, setTitle]     = useState(editing?.name ?? '')
  const [content, setContent] = useState(editing?.content ?? '')
  const [isCode, setIsCode]   = useState(editing?.isCode ?? false)
  const [saving, setSaving]   = useState(false)

  const canSave = content.trim().length > 0

  const handleSave = async () => {
    if (!canSave || saving) return
    setSaving(true)
    const name = title.trim() || firstLine(content) || 'Untitled note'
    try {
      if (editing) {
        await onSave({
          ...editing,
          name,
          content,
          isCode,
          fileSize: bytesOfText(content),
          updatedDate: Date.now(),
        })
      } else {
        await onSave({
          id: crypto.randomUUID(),
          kind: 'note',
          name,
          content,
          isCode,
          category: 'notes',
          fileSize: bytesOfText(content),
          uploadDate: Date.now(),
          favorite: false,
        })
      }
    } catch (err) {
      onToast('Failed to save note: ' + err.message, 'error')
      setSaving(false)
    }
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#0d0d0d] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e1e1e] flex-shrink-0">
        <h2 className="text-sm font-semibold text-slate-100">{editing ? 'Edit Note' : 'New Note'}</h2>
        <button
          onClick={onClose}
          disabled={saving}
          className="w-7 h-7 rounded-lg hover:bg-[#1e1e1e] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors disabled:opacity-40"
        >
          <IconX className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all flex-shrink-0"
        />

        <textarea
          value={content}
          autoFocus
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste or write text, code, snippets…"
          spellCheck={!isCode}
          className={`w-full flex-1 min-h-[220px] resize-none bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all ${
            isCode ? 'font-mono leading-relaxed' : ''
          }`}
        />

        <div className="flex items-center justify-between flex-shrink-0">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={isCode}
              onClick={() => setIsCode(v => !v)}
              className={`relative w-9 h-5 rounded-full transition-colors ${isCode ? 'bg-emerald-600' : 'bg-[#2a2a2a]'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${isCode ? 'translate-x-4' : ''}`} />
            </button>
            <span className="text-xs text-slate-400">Code / monospace</span>
          </label>
          <span className="text-[10px] text-slate-600">{content.length} chars</span>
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
          disabled={!canSave || saving}
          className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1.5"
        >
          <IconNote className="w-3.5 h-3.5" />
          {editing ? 'Save Changes' : 'Save Note'}
        </button>
      </div>
    </div>
  )
}

function firstLine(text) {
  const line = (text ?? '').split('\n').find(l => l.trim().length > 0) ?? ''
  return line.trim().slice(0, 60)
}
