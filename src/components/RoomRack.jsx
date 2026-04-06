import { useState, useRef, useEffect, useMemo } from 'react'
import { DragDropContext } from '@hello-pangea/dnd'
import { Calendar, Wifi, WifiOff, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import { getContinuousDates, getTodayCheckIns, getTodayCheckOuts, isToday } from '../utils/dateUtils'
import { useRoomRack } from '../hooks/useRoomRack'
import DateHeader, { ROOM_LABEL_WIDTH } from './DateHeader'
import RoomRow from './RoomRow'
import Legend from './Legend'
import ReservationModal from './ReservationModal'
import AIAssignButton from './AIAssignButton'

// Weekly = wider cells (14-day zoom), Monthly = narrower cells (30-day zoom)
const CELL_WIDTH = { weekly: 80, monthly: 40 }
// Fixed range: 60 days before today → 150 days after (today is always index 60)
const DAYS_BEFORE = 60
const DAYS_AFTER = 150

export default function RoomRack() {
  const [view, setView] = useState('weekly')
  const [selectedReservation, setSelectedReservation] = useState(null)
  const timelineRef = useRef(null)

  const { rooms, reservations, loading, error, usingLiveData, moveReservation, aiAssignRooms } =
    useRoomRack()

  // Dates never change (fixed range anchored to today)
  const dates = useMemo(() => getContinuousDates(DAYS_BEFORE, DAYS_AFTER), [])
  const todayColIndex = DAYS_BEFORE // today is always at this index
  const cellWidth = CELL_WIDTH[view]
  const totalTimelineWidth = dates.length * cellWidth

  const checkInsToday = getTodayCheckIns(reservations)
  const checkOutsToday = getTodayCheckOuts(reservations)

  // Scroll to today whenever zoom level changes (cellWidth changes)
  useEffect(() => {
    if (!timelineRef.current) return
    // Show ~2 days of context before today
    timelineRef.current.scrollLeft = Math.max(0, (todayColIndex - 2) * cellWidth)
  }, [cellWidth])

  function goToToday() {
    if (!timelineRef.current) return
    timelineRef.current.scrollLeft = Math.max(0, (todayColIndex - 2) * cellWidth)
  }

  function onDragEnd(result) {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId) return
    const [newRoomId] = destination.droppableId.split('::')
    moveReservation(draggableId, newRoomId)
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* ── Top nav bar ── */}
      <header className="bg-brand-navy text-white px-4 py-3 flex items-center justify-between flex-shrink-0 shadow-lg">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: '#FF6B35' }}
          >
            <Calendar size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight tracking-tight">Hostlio</h1>
            <p className="text-[10px] text-white/50 leading-none">Room Rack</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Today's check-in/out summary */}
          {checkInsToday.length > 0 && (
            <span className="hidden sm:inline bg-green-500/20 text-green-300 px-2.5 py-1 rounded-full text-xs font-medium">
              {checkInsToday.length} Check-in{checkInsToday.length !== 1 ? 's' : ''}
            </span>
          )}
          {checkOutsToday.length > 0 && (
            <span className="hidden sm:inline bg-red-500/20 text-red-300 px-2.5 py-1 rounded-full text-xs font-medium">
              {checkOutsToday.length} Check-out{checkOutsToday.length !== 1 ? 's' : ''}
            </span>
          )}

          <AIAssignButton onAssign={aiAssignRooms} />

          <div
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${
              usingLiveData ? 'bg-green-500/20 text-green-300' : 'bg-white/10 text-white/50'
            }`}
            title={usingLiveData ? 'Connected to Airtable' : 'Using mock data'}
          >
            {usingLiveData ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span className="hidden md:inline">{usingLiveData ? 'Live' : 'Demo'}</span>
          </div>
        </div>
      </header>

      {/* ── Toolbar ── */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-3 flex-shrink-0">
        {/* Today button */}
        <button
          onClick={goToToday}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
        >
          Today
        </button>

        {/* Current date display */}
        <span className="text-sm font-semibold text-slate-700 flex-1">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </span>

        {/* Zoom toggle: Weekly = 14-day view, Monthly = 30-day view */}
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-semibold">
          <button
            onClick={() => setView('weekly')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              view === 'weekly'
                ? 'bg-white text-brand-navy shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
            title="Zoom in — wider cells, ~14 days visible"
          >
            Weekly
          </button>
          <button
            onClick={() => setView('monthly')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              view === 'monthly'
                ? 'bg-white text-brand-navy shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
            title="Zoom out — narrower cells, ~30 days visible"
          >
            Monthly
          </button>
        </div>
      </div>

      {/* ── Legend ── */}
      <Legend />

      {/* ── Loading bar ── */}
      {loading && (
        <div className="flex items-center justify-center gap-2 py-2 bg-orange-50 text-orange-600 text-sm border-b border-orange-200 flex-shrink-0">
          <RefreshCw size={14} className="animate-spin" />
          Loading live data from Airtable…
        </div>
      )}

      {/* ── Airtable error banner ── */}
      {error && !loading && (
        <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 text-xs border-b border-red-200 flex-shrink-0">
          <span className="font-semibold">Airtable error:</span>
          <span className="truncate">{error}</span>
          <span className="ml-auto text-red-400">Showing mock data — check console for details</span>
        </div>
      )}

      {/* ── Live data status strip ── */}
      {usingLiveData && !loading && (
        <div className="flex items-center gap-3 px-4 py-1.5 bg-green-50 text-green-700 text-xs border-b border-green-200 flex-shrink-0">
          <Wifi size={11} />
          <span className="font-semibold">Live Airtable data</span>
          <span className="text-green-500">·</span>
          <span>{rooms.length} room{rooms.length !== 1 ? 's' : ''}</span>
          <span className="text-green-500">·</span>
          <span>{reservations.filter((r) => r.roomId).length} reservation{reservations.filter((r) => r.roomId).length !== 1 ? 's' : ''} matched</span>
          {reservations.filter((r) => !r.roomId).length > 0 && (
            <>
              <span className="text-green-500">·</span>
              <span className="text-amber-600 font-medium">
                {reservations.filter((r) => !r.roomId).length} unmatched — check console
              </span>
            </>
          )}
        </div>
      )}

      {/* ── Main scrollable timeline ── */}
      <div className="flex-1 overflow-auto" ref={timelineRef}>
        <DragDropContext onDragEnd={onDragEnd}>
          <div
            className="relative"
            style={{ minWidth: ROOM_LABEL_WIDTH + totalTimelineWidth }}
          >
            <DateHeader
              dates={dates}
              cellWidth={cellWidth}
              todayColIndex={todayColIndex}
              checkIns={checkInsToday}
              checkOuts={checkOutsToday}
              view={view}
            />

            {/* Today vertical dashed line — spans all rows */}
            <div
              className="absolute bottom-0 pointer-events-none z-10"
              style={{
                top: 0,
                left: ROOM_LABEL_WIDTH + todayColIndex * cellWidth + Math.floor(cellWidth / 2),
                borderLeft: '2px dashed #FF6B35',
                opacity: 0.5,
              }}
            />

            {rooms.map((room) => (
              <RoomRow
                key={room.id}
                room={room}
                dates={dates}
                cellWidth={cellWidth}
                todayColIndex={todayColIndex}
                reservations={reservations.filter((r) => r.roomId === room.id)}
                onSelect={setSelectedReservation}
              />
            ))}

            {rooms.length === 0 && !loading && (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <p>No rooms configured.</p>
              </div>
            )}
          </div>
        </DragDropContext>
      </div>

      {selectedReservation && (
        <ReservationModal
          reservation={selectedReservation}
          rooms={rooms}
          onClose={() => setSelectedReservation(null)}
        />
      )}
    </div>
  )
}
