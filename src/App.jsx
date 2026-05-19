import { useState, useEffect, useCallback } from 'react'
import { db } from './utils/db'
import { triggerDownload, openInNewTab } from './utils/fileUtils'
import Dashboard from './components/Dashboard'
import UploadModal from './components/UploadModal'
import ToastContainer from './components/ToastContainer'
import ConfirmDialog from './components/ConfirmDialog'

let toastSeq = 0

export default function App() {
  const [assets, setAssets]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [showUpload, setShowUpload]   = useState(false)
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
      .catch(() => { toast('Failed to load assets', 'error'); setLoading(false) })
  }, [toast])

  const handleUpload = useCallback(async (asset) => {
    try {
      await db.add(asset)
      setAssets(prev => [...prev, asset])
      toast(`"${asset.name}" uploaded`)
      setShowUpload(false)
    } catch (err) {
      toast('Failed to save: ' + err.message, 'error')
    }
  }, [toast])

  const handleDelete = useCallback(async (id) => {
    try {
      await db.delete(id)
      setAssets(prev => prev.filter(a => a.id !== id))
      toast('Asset deleted', 'info')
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
      openInNewTab(asset)
    } catch {
      toast('Could not open file', 'error')
    }
  }, [toast])

  return (
    <div className="relative w-[420px] h-[600px] flex flex-col bg-[#0d0d0d] text-slate-100 overflow-hidden select-none">
      <Dashboard
        assets={assets}
        loading={loading}
        onUpload={() => setShowUpload(true)}
        onDelete={setDeleteTarget}
        onToggleFavorite={handleToggleFavorite}
        onDownload={handleDownload}
        onOpenInTab={handleOpenInTab}
      />

      {showUpload && (
        <UploadModal
          onUpload={handleUpload}
          onClose={() => setShowUpload(false)}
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
