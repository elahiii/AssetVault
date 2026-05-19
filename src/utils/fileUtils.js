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
