export const CATEGORIES = [
  { id: 'logos',     label: 'Logos',     color: 'text-violet-400 bg-violet-500/10' },
  { id: 'images',    label: 'Images',    color: 'text-blue-400 bg-blue-500/10' },
  { id: 'prompts',   label: 'Prompts',   color: 'text-emerald-400 bg-emerald-500/10' },
  { id: 'banners',   label: 'Banners',   color: 'text-pink-400 bg-pink-500/10' },
  { id: 'documents', label: 'Documents', color: 'text-amber-400 bg-amber-500/10' },
  { id: 'other',     label: 'Other',     color: 'text-slate-400 bg-slate-500/10' },
]

export function getCategoryColor(id) {
  return CATEGORIES.find(c => c.id === id)?.color ?? 'text-slate-400 bg-slate-500/10'
}

export function formatSize(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function isImage(type) {
  return typeof type === 'string' && type.startsWith('image/')
}

// A file whose bytes are meaningful as plain text (so it can be copied to clipboard).
export function isTextType(type) {
  if (typeof type !== 'string') return false
  return (
    type.startsWith('text/') ||
    type === 'application/json' ||
    type === 'application/xml' ||
    type === 'application/javascript'
  )
}

export function getFileTypeLabel(type) {
  if (!type) return 'File'
  if (type.startsWith('image/')) return type.split('/')[1].toUpperCase()
  if (type === 'application/pdf') return 'PDF'
  if (type.includes('zip') || type.includes('compressed') || type.includes('archive')) return 'ZIP'
  if (type.startsWith('text/')) return 'TXT'
  return 'File'
}

export async function generateThumbnail(file) {
  if (!isImage(file.type)) return null
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const MAX = 160
        const scale = Math.min(MAX / img.width, MAX / img.height, 1)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/webp', 0.75))
      }
      img.onerror = () => resolve(null)
      img.src = e.target.result
    }
    reader.onerror = () => resolve(null)
    reader.readAsDataURL(file)
  })
}

export function fileToArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

export function triggerDownload(asset) {
  const blob = new Blob([asset.data], { type: asset.fileType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = asset.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function openInNewTab(asset) {
  const blob = new Blob([asset.data], { type: asset.fileType })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

export const ACCEPTED_TYPES = [
  'image/*',
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'text/*',
  '.zip',
  '.txt',
  '.md',
  '.prompt',
].join(',')

/* ------------------------------------------------------------------ *
 * Copy-to-clipboard
 * ------------------------------------------------------------------ */

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Re-encode any image asset to a PNG blob — the clipboard only reliably
// accepts image/png, so we normalise before writing.
async function imageAssetToPngBlob(asset) {
  const blob = new Blob([asset.data], { type: asset.fileType })
  const url = URL.createObjectURL(blob)
  try {
    const img = await loadImage(url)
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth || img.width
    canvas.height = img.naturalHeight || img.height
    canvas.getContext('2d').drawImage(img, 0, 0)
    return await new Promise((resolve, reject) =>
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('encode failed'))), 'image/png')
    )
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

// Copy an item to the clipboard. Returns a short label describing what was
// copied (used for the toast). Throws if the item can't be copied.
export async function copyAssetToClipboard(asset) {
  if (asset.kind === 'link') {
    await navigator.clipboard.writeText(asset.url ?? '')
    return 'Link copied'
  }
  if (asset.kind === 'note') {
    await navigator.clipboard.writeText(asset.content ?? '')
    return 'Note copied'
  }
  // Files
  if (isImage(asset.fileType)) {
    const png = await imageAssetToPngBlob(asset)
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
    return 'Image copied'
  }
  if (isTextType(asset.fileType)) {
    const text = new TextDecoder().decode(asset.data)
    await navigator.clipboard.writeText(text)
    return 'Text copied'
  }
  throw new Error('This file type cannot be copied')
}

// Whether an item exposes a "copy" action at all.
export function canCopy(asset) {
  if (!asset) return false
  if (asset.kind === 'link' || asset.kind === 'note') return true
  return isImage(asset.fileType) || isTextType(asset.fileType)
}

/* ------------------------------------------------------------------ *
 * Links & notes
 * ------------------------------------------------------------------ */

// Normalise user-typed URLs (adds https:// when a scheme is missing).
export function normalizeUrl(raw) {
  const v = (raw ?? '').trim()
  if (!v) return ''
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(v) || v.startsWith('mailto:')) return v
  return `https://${v}`
}

export function isValidUrl(raw) {
  try {
    new URL(normalizeUrl(raw))
    return true
  } catch {
    return false
  }
}

// A compact, display-friendly hostname for a link.
export function hostnameOf(url) {
  try {
    return new URL(normalizeUrl(url)).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function bytesOfText(str) {
  return new Blob([str ?? '']).size
}
