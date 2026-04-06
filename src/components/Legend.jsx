import { PLATFORMS, ROOM_STATUSES } from '../data/mockData'

export default function Legend() {
  return (
    <div className="flex flex-wrap gap-6 px-4 py-3 bg-white border-b border-slate-200 text-xs">
      <div className="flex flex-wrap gap-2 items-center">
        <span className="font-semibold text-slate-500 uppercase tracking-wide mr-1">Platform</span>
        {Object.entries(PLATFORMS).map(([key, p]) => (
          <span
            key={key}
            className="flex items-center gap-1.5 px-2 py-1 rounded-full font-medium"
            style={{ backgroundColor: p.bg, color: p.text }}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: p.color }}
            />
            {p.label}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <span className="font-semibold text-slate-500 uppercase tracking-wide mr-1">
          Room Status
        </span>
        {Object.entries(ROOM_STATUSES).map(([key, s]) => (
          <span
            key={key}
            className="flex items-center gap-1.5 px-2 py-1 rounded-full font-medium bg-white border"
            style={{ borderColor: s.color, color: s.color }}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: s.color }}
            />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  )
}
