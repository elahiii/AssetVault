import { IconTrash, IconX } from './Icons'

export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 animate-fade-in">
      <div className="bg-[#1a1a1a] border border-[#2d2d2d] rounded-2xl p-5 mx-4 w-full max-w-[300px] shadow-2xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-red-500/15 flex items-center justify-center flex-shrink-0">
            <IconTrash className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">Delete Asset</p>
            <p className="text-xs text-slate-400 mt-0.5">{message}</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={onCancel}
            className="flex-1 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-[#252525] hover:bg-[#2d2d2d] border border-[#2d2d2d] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
