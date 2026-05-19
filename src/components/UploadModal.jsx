import { useState, useRef, useCallback } from 'react'
import { CATEGORIES, ACCEPTED_TYPES, generateThumbnail, fileToArrayBuffer, formatSize, isImage } from '../utils/fileUtils'
import { IconUpload, IconX, IconFile, IconPhoto } from './Icons'

export default function UploadModal({ onUpload, onClose, onToast }) {
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState('images')
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const inputRef = useRef(null)

  const acceptFile = useCallback((f) => {
    if (!f) return
    setFile(f)
    // auto-select category from file type
    if (f.type.startsWith('image/')) setCategory('images')
    else if (f.type === 'application/pdf') setCategory('documents')
    else if (f.type.includes('zip')) setCategory('other')
    else if (f.type.startsWith('text/')) setCategory('prompts')
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) acceptFile(dropped)
  }, [acceptFile])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleUpload = async () => {
    if (!file || isUploading) return
    setIsUploading(true)
    setProgress(20)
    try {
      const [data, thumbnail] = await Promise.all([
        fileToArrayBuffer(file),
        generateThumbnail(file),
      ])
      setProgress(80)
      const asset = {
        id: crypto.randomUUID(),
        name: file.name,
        category,
        uploadDate: Date.now(),
        fileType: file.type || 'application/octet-stream',
        fileSize: file.size,
        data,
        thumbnail,
        favorite: false,
      }
      await onUpload(asset)
      setProgress(100)
    } catch (err) {
      onToast('Upload failed: ' + err.message, 'error')
      setIsUploading(false)
      setProgress(0)
    }
  }

  const img = file && isImage(file.type)

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#0d0d0d] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e1e1e] flex-shrink-0">
        <h2 className="text-sm font-semibold text-slate-100">Upload Asset</h2>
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
          onClick={() => !file && inputRef.current?.click()}
          className={`relative rounded-2xl border-2 border-dashed transition-all duration-150 ${
            isDragOver
              ? 'border-indigo-500 bg-indigo-500/5'
              : file
              ? 'border-[#2a2a2a] bg-[#161616]'
              : 'border-[#2a2a2a] bg-[#161616] hover:border-indigo-500/40 hover:bg-indigo-500/5 cursor-pointer'
          }`}
        >
          {file ? (
            <div className="flex items-center gap-3 p-4">
              {/* Preview */}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#1e1e1e] border border-[#2a2a2a] flex-shrink-0 flex items-center justify-center">
                {img ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <IconFile className="w-6 h-6 text-slate-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{file.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{formatSize(file.size)}</p>
                <p className="text-[10px] text-slate-600 mt-0.5">{file.type || 'Unknown type'}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFile(null) }}
                className="w-7 h-7 rounded-lg bg-[#252525] hover:bg-[#2d2d2d] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors flex-shrink-0"
              >
                <IconX className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-3">
                <IconUpload className="w-5 h-5 text-indigo-400" />
              </div>
              <p className="text-sm font-medium text-slate-300">Drop file here</p>
              <p className="text-xs text-slate-500 mt-1">or click to browse</p>
              <p className="text-[10px] text-slate-700 mt-2">
                Images, PDFs, ZIPs, Text files
              </p>
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={(e) => acceptFile(e.target.files[0])}
        />

        {/* Browse button when no file */}
        {!file && (
          <button
            onClick={() => inputRef.current?.click()}
            className="w-full py-2.5 rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1e1e1e] text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            Browse Files
          </button>
        )}

        {/* Category */}
        <div>
          <p className="text-xs font-semibold text-slate-400 mb-2">Category</p>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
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
              <span className="text-xs text-slate-500">Uploading...</span>
              <span className="text-xs text-indigo-400">{progress}%</span>
            </div>
            <div className="h-1 bg-[#1e1e1e] rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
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
          disabled={!file || isUploading}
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
              Upload Asset
            </>
          )}
        </button>
      </div>
    </div>
  )
}
