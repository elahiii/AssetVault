import { IconSearch, IconX } from './Icons'

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative flex-1">
      <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search assets..."
        className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl pl-8 pr-8 py-2 text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
        >
          <IconX className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
