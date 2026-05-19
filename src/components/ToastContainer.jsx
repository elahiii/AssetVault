import { IconCheck, IconX } from './Icons'

const ICONS = {
  success: <IconCheck className="w-4 h-4 text-emerald-400" />,
  error:   <IconX className="w-4 h-4 text-red-400" />,
  info:    <span className="w-4 h-4 flex items-center justify-center text-indigo-400 font-bold text-xs">i</span>,
}

const BG = {
  success: 'border-emerald-500/30 bg-emerald-500/10',
  error:   'border-red-500/30 bg-red-500/10',
  info:    'border-indigo-500/30 bg-indigo-500/10',
}

export default function ToastContainer({ toasts }) {
  if (!toasts.length) return null
  return (
    <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-2 z-50 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-medium text-slate-200 animate-slide-up ${BG[t.type] ?? BG.info} backdrop-blur-sm`}
        >
          {ICONS[t.type] ?? ICONS.info}
          <span className="flex-1 text-xs">{t.message}</span>
        </div>
      ))}
    </div>
  )
}
