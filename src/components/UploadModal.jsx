import { useState, useRef, useCallback, useEffect } from 'react'
import { CATEGORIES, ACCEPTED_TYPES, generateThumbnail, fileToArrayBuffer, formatSize, isImage } from '../utils/fileUtils'
import { IconUpload, IconX, IconFile, IconPhoto } from './Icons'

function autoCategory(type) {
  if (type.startsWith('image/')) return 'images'
  if (type === 'application/pdf') return 'documents'
  if (type.includes('zip')) return 'other'
  if (type.startsWith('text/')) return 'prompts'
  return 'other'
}

export default function UploadModal({ onUpload, onClose, onToast }) {
  const [files, setFiles] = useState([])
  const [category, setCategory] = useState('images')
  const [categoryTouched, setCategoryTouched] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [done, setDone] = useState(0)
  const inputRef = useRef(null)

  // Keep the previews' object URLs stable per file and clean them up.
  const previews = useRef(new Map())
  useEffect(() => () => {
    previews.current.forEach(url => URL.revokeObjectURL(url))
    previews.current.clear()
  }, [])

  const previewUrl = (file) => {
    if (!isImage(file.type)) return null
    if (!previews.current.has(file)) {
      previews.current.set(file, URL.createObjectURL(file))
    }
    return previews.current.get(file)
  }

  const addFiles = useCallback((list) => {
    const incoming = Array.from(list || [])
    if (!incoming.length) return
    setFiles(prev => {
      const seen = new Set(prev.map(f => `${f.name}:${f.size}`))
      const merged = [...prev]
      for (const f of incoming) {
        const key = `${f.name}:${f.size}`
        if (!seen.has(key)) { seen.add(key); merged.push(f) }
      }
      // Auto-pick a category from the first file until the user overrides it.
      if (!categoryTouched && merged.length) setCategory(autoCategory(merged[0].type))
      return merged
    })
  }, [categoryTouched])

  const removeFile = (file) => {
    const url = previews.current.get(file)
    if (url) { URL.revokeObjectURL(url); previews.current.delete(file) }
    setFiles(prev => prev.filter(f => f !== file))
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    addFiles(e.dataTransfer.files)
  }, [addFiles])

  const handleDragOver = useCallback((e) => { e.preventDefault(); setIsDragOver(true) }, [])
  const handleDragLeave = useCallback((e) => { e.preventDefault(); setIsDragOver(false) }, [])

  const handleUpload = async () => {
    if (!files.length || isUploading) return
    setIsUploading(true)
    setDone(0)
    try {
      const assets = []
      for (const file of files) {
        const [data, thumbnail] = await Promise.all([
          fileToArrayBuffer(file),
          generateThumbnail(file),
        ])
        assets.push({
          id: crypto.randomUUID(),
          kind: 'file',
          name: file.name,
          category,
          uploadDate: Date.now(),
          fileType: file.type || 'application/octet-stream',
          fileSize: file.size,
          data,
          thumbnail,
          favorite: false,
        })
        setDone(d => d + 1)
      }
      await onUpload(assets)
    } catch (err) {
      onToast('Upload failed: ' + err.message, 'error')
      setIsUploading(false)
    }
  }

  const total = files.length
  const progress = total ? Math.round((done / total) * 100) : 0

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#0d0d0d] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e1e1e] flex-shrink-0">
        <h2 className="text-sm font-semibold text-slate-100">
          Upload {total > 0 ? `${total} ${total === 1 ? 'File' : 'Files'}` : 'Assets'}
        </h2>
        <button
          onClick={onClose}
          disabled={isUploading}
          className="w-7 h-7 rounded-lg hover:bg-[#1e1e1e] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors disabled:opacity-40"
        >
          <IconX className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
          className={`relative rounded-2xl border-2 border-dashed transition-all duration-150 cursor-pointer ${
            isDragOver
              ? 'border-indigo-500 bg-indigo-500/5'
              : 'border-[#2a2a2a] bg-[#161616] hover:border-indigo-500/40 hover:bg-indigo-500/5'
          }`}
        >
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-3">
              <IconUpload className="w-5 h-5 text-indigo-400" />
            </div>
            <p className="text-sm font-medium text-slate-300">Drop files here</p>
            <p className="text-xs text-slate-500 mt-1">or click to browse · select multiple</p>
            <p className="text-[10px] text-slate-700 mt-2">Images, PDFs, ZIPs, Text files</p>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
        />

        {/* Selected files */}
        {total > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-400">
                Selected · {total} · {formatSize(files.reduce((s, f) => s + f.size, 0))}
              </p>
              {!isUploading && (
                <button
                  onClick={() => { files.forEach(removeFile) }}
                  className="text-[10px] text-slate-500 hover:text-red-400 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
              {files.map((file) => {
                const url = previewUrl(file)
                return (
                  <div key={`${file.name}:${file.size}`} className="flex items-center gap-2.5 bg-[#161616] border border-[#222] rounded-xl px-2.5 py-2">
                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-[#1e1e1e] border border-[#2a2a2a] flex-shrink-0 flex items-center justify-center">
                      {url
                        ? <img src={url} alt="" className="w-full h-full object-cover" />
                        : <IconFile className="w-4 h-4 text-slate-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-200 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-500">{formatSize(file.size)}</p>
                    </div>
                    {!isUploading && (
                      <button
                        onClick={() => removeFile(file)}
                        className="w-6 h-6 rounded-lg bg-[#252525] hover:bg-[#2d2d2d] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors flex-shrink-0"
                      >
                        <IconX className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Category */}
        <div>
          <p className="text-xs font-semibold text-slate-400 mb-2">
            Category {total > 1 && <span className="text-slate-600 font-normal">· applied to all</span>}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setCategory(cat.id); setCategoryTouched(true) }}
                className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                  category === cat.id
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-[#1a1a1a] border-[#2a2a2a] text-slate-400 hover:text-slate-200 hover:border-[#333]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Progress bar */}
        {isUploading && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Uploading {done}/{total}…</span>
              <span className="text-xs text-indigo-400">{progress}%</span>
            </div>
            <div className="h-1 bg-[#1e1e1e] rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex gap-3 px-4 py-3 border-t border-[#1e1e1e] flex-shrink-0">
        <button
          onClick={onClose}
          disabled={isUploading}
          className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-400 bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] transition-colors disabled:opacity-40"
        >
          Cancel
        </button>
        <button
          onClick={handleUpload}
          disabled={!total || isUploading}
          className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1.5"
        >
          {isUploading ? (
            <>
              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Uploading
            </>
          ) : (
            <>
              <IconUpload className="w-3.5 h-3.5" />
              {total > 1 ? `Upload ${total} Files` : 'Upload Asset'}
            </>
          )}
        </button>
      </div>
    </div>
  )
}
