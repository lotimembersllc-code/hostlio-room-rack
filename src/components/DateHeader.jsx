import { isToday, format, groupByMonth } from '../utils/dateUtils'
import { LogIn, LogOut } from 'lucide-react'

export const ROOM_LABEL_WIDTH = 200
export const DATE_HEADER_HEIGHT = 54 // month row (22) + day row (32)

export default function DateHeader({ dates, cellWidth, todayColIndex, checkIns, checkOuts, view }) {
  const monthGroups = groupByMonth(dates)
  const todayStr = format(new Date(), 'yyyy-MM-dd')

  return (
    <div
      className="sticky top-0 z-20 bg-white select-none"
      style={{ borderBottom: '2px solid #e2e8f0' }}
    >
      {/* ── Row 1: Month labels ── */}
      <div className="flex" style={{ height: 22, borderBottom: '1px solid #e2e8f0' }}>
        {/* Sticky room-label spacer */}
        <div
          className="flex-shrink-0 bg-white border-r-2 border-slate-200"
          style={{ width: ROOM_LABEL_WIDTH, position: 'sticky', left: 0, zIndex: 2 }}
        />
        {/* Month label cells */}
        {monthGroups.map((group, i) => (
          <div
            key={i}
            className="flex-shrink-0 flex items-center px-2 border-r border-slate-200 overflow-hidden"
            style={{
              width: group.count * cellWidth,
              background: i % 2 === 0 ? '#f8fafc' : '#f1f5f9',
            }}
          >
            <span className="text-[10px] font-bold text-brand-navy uppercase tracking-widest truncate">
              {group.label}
            </span>
          </div>
        ))}
      </div>

      {/* ── Row 2: Day number cells ── */}
      <div className="flex" style={{ height: 32 }}>
        {/* Sticky room-label spacer */}
        <div
          className="flex-shrink-0 bg-white border-r-2 border-slate-200 flex items-center justify-center"
          style={{ width: ROOM_LABEL_WIDTH, position: 'sticky', left: 0, zIndex: 2 }}
        >
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            Rooms
          </span>
        </div>

        {/* Date cells */}
        {dates.map((date, i) => {
          const today = isToday(date)
          const dateStr = format(date, 'yyyy-MM-dd')
          const hasCheckIn = checkIns.some((r) => r.checkIn === dateStr)
          const hasCheckOut = checkOuts.some((r) => r.checkOut === dateStr)
          const isWeekend = date.getDay() === 0 || date.getDay() === 6

          return (
            <div
              key={i}
              className="flex-shrink-0 relative flex flex-col items-center justify-center border-r"
              style={{
                width: cellWidth,
                borderColor: 'rgba(203,213,225,0.7)',
                backgroundColor: today
                  ? 'rgba(255,107,53,0.08)'
                  : isWeekend
                  ? '#f8fafc'
                  : 'white',
              }}
            >
              {/* Day letter */}
              <span
                className="text-[9px] font-medium leading-none"
                style={{ color: today ? '#FF6B35' : isWeekend ? '#94a3b8' : '#94a3b8' }}
              >
                {view === 'weekly' ? format(date, 'EEE') : format(date, 'EEEEE')}
              </span>

              {/* Date number */}
              {today ? (
                <span
                  className="text-[11px] font-bold leading-none mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: '#FF6B35' }}
                >
                  {format(date, 'd')}
                </span>
              ) : (
                <span
                  className="text-[11px] font-semibold leading-none mt-0.5"
                  style={{ color: isWeekend ? '#94a3b8' : '#475569' }}
                >
                  {format(date, 'd')}
                </span>
              )}

              {/* Check-in / check-out micro-icons */}
              {(hasCheckIn || hasCheckOut) && (
                <div className="absolute bottom-0.5 flex gap-px">
                  {hasCheckIn && <LogIn size={7} style={{ color: '#22c55e' }} />}
                  {hasCheckOut && <LogOut size={7} style={{ color: '#FF6B35' }} />}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
