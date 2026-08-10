import { useState, useEffect, useCallback } from 'react'
import { db } from './utils/db'
import { triggerDownload, openInNewTab, copyAssetToClipboard, normalizeUrl } from './utils/fileUtils'
import Dashboard from './components/Dashboard'
import UploadModal from './components/UploadModal'
import LinkModal from './components/LinkModal'
import NoteModal from './components/NoteModal'
import ToastContainer from './components/ToastContainer'
import ConfirmDialog from './components/ConfirmDialog'

let toastSeq = 0

export default function App() {
  const [assets, setAssets]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [showUpload, setShowUpload]   = useState(false)
  const [showLink, setShowLink]       = useState(false)
  const [showNote, setShowNote]       = useState(false)
  const [editing, setEditing]         = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toasts, setToasts]           = useState([])

  const toast = useCallback((message, type = 'success') => {
    const id = ++toastSeq
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000)
  }, [])

  useEffect(() => {
    db.getAll()
      .then(data => { setAssets(data); setLoading(false) })
      .catch(() => { toast('Failed to load items', 'error'); setLoading(false) })
  }, [toast])

  const closeModals = useCallback(() => {
    setShowUpload(false)
    setShowLink(false)
    setShowNote(false)
    setEditing(null)
  }, [])

  // Batch file upload — receives an array of ready-to-store assets.
  const handleUpload = useCallback(async (items) => {
    try {
      for (const a of items) await db.add(a)
      setAssets(prev => [...prev, ...items])
      toast(items.length === 1 ? `"${items[0].name}" uploaded` : `${items.length} files uploaded`)
      setShowUpload(false)
    } catch (err) {
      toast('Failed to save: ' + err.message, 'error')
      throw err
    }
  }, [toast])

  // Add or update a single item (link or note).
  const handleSaveItem = useCallback(async (item) => {
    try {
      const exists = assets.some(a => a.id === item.id)
      if (exists) {
        await db.update(item.id, item)
        setAssets(prev => prev.map(a => (a.id === item.id ? { ...a, ...item } : a)))
        toast('Changes saved', 'info')
      } else {
        await db.add(item)
        setAssets(prev => [...prev, item])
        toast(item.kind === 'link' ? 'Link saved' : 'Note saved')
      }
      closeModals()
    } catch (err) {
      toast('Failed to save: ' + err.message, 'error')
      throw err
    }
  }, [assets, toast, closeModals])

  const handleDelete = useCallback(async (id) => {
    try {
      await db.delete(id)
      setAssets(prev => prev.filter(a => a.id !== id))
      toast('Item deleted', 'info')
    } catch {
      toast('Delete failed', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }, [toast])

  const handleToggleFavorite = useCallback(async (id) => {
    const asset = assets.find(a => a.id === id)
    if (!asset) return
    const next = !asset.favorite
    try {
      await db.update(id, { favorite: next })
      setAssets(prev => prev.map(a => a.id === id ? { ...a, favorite: next } : a))
      toast(next ? 'Added to favorites' : 'Removed from favorites', 'info')
    } catch {
      toast('Update failed', 'error')
    }
  }, [assets, toast])

  const handleDownload = useCallback(async (id) => {
    try {
      const asset = await db.get(id)
      triggerDownload(asset)
    } catch {
      toast('Download failed', 'error')
    }
  }, [toast])

  const handleOpenInTab = useCallback(async (id) => {
    try {
      const asset = await db.get(id)
      if (asset.kind === 'link') {
        window.open(normalizeUrl(asset.url), '_blank', 'noopener,noreferrer')
        return
      }
      openInNewTab(asset)
    } catch {
      toast('Could not open item', 'error')
    }
  }, [toast])

  const handleCopy = useCallback(async (id) => {
    try {
      const asset = await db.get(id)
      const label = await copyAssetToClipboard(asset)
      toast(label, 'success')
    } catch (err) {
      toast(err?.message || 'Copy failed', 'error')
    }
  }, [toast])

  const handleEdit = useCallback((asset) => {
    setEditing(asset)
    if (asset.kind === 'link') setShowLink(true)
    else if (asset.kind === 'note') setShowNote(true)
  }, [])

  return (
    <div className="relative w-[420px] h-[600px] flex flex-col bg-[#0d0d0d] text-slate-100 overflow-hidden select-none">
      <Dashboard
        assets={assets}
        loading={loading}
        onUpload={() => { setEditing(null); setShowUpload(true) }}
        onAddLink={() => { setEditing(null); setShowLink(true) }}
        onAddNote={() => { setEditing(null); setShowNote(true) }}
        onDelete={setDeleteTarget}
        onToggleFavorite={handleToggleFavorite}
        onDownload={handleDownload}
        onOpenInTab={handleOpenInTab}
        onCopy={handleCopy}
        onEdit={handleEdit}
      />

      {showUpload && (
        <UploadModal
          onUpload={handleUpload}
          onClose={closeModals}
          onToast={toast}
        />
      )}

      {showLink && (
        <LinkModal
          editing={editing?.kind === 'link' ? editing : null}
          onSave={handleSaveItem}
          onClose={closeModals}
          onToast={toast}
        />
      )}

      {showNote && (
        <NoteModal
          editing={editing?.kind === 'note' ? editing : null}
          onSave={handleSaveItem}
          onClose={closeModals}
          onToast={toast}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          message="This action cannot be undone."
          onConfirm={() => handleDelete(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <ToastContainer toasts={toasts} />
    </div>
  )
}
