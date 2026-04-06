import { Droppable } from '@hello-pangea/dnd'
import { Bed, BedDouble, Building2 } from 'lucide-react'
import ReservationBlock from './ReservationBlock'
import { ROOM_STATUSES } from '../data/mockData'
import { getReservationPosition } from '../utils/dateUtils'
import { ROOM_LABEL_WIDTH } from './DateHeader'

const ROW_HEIGHT = 52

const ROOM_TYPE_ICONS = {
  Single: Bed,
  Double: BedDouble,
  Twin: BedDouble,
  Suite: Building2,
  Dorm: Bed,
}

export default function RoomRow({ room, dates, cellWidth, todayColIndex, reservations, onSelect }) {
  const status = ROOM_STATUSES[room.status] || ROOM_STATUSES.clean
  const Icon = ROOM_TYPE_ICONS[room.type] || Bed
  const totalWidth = dates.length * cellWidth
  const isDorm = room.type === 'Dorm'

  const bedGroups = isDorm
    ? room.beds.map((bed) => ({
        bed,
        reservations: reservations.filter((r) => r.bedId === bed.id),
      }))
    : [{ bed: null, reservations }]

  const rowsCount = isDorm ? Math.max(room.beds.length, 1) : 1
  const totalRowHeight = rowsCount * ROW_HEIGHT

  // CSS repeating gradient for vertical grid lines (one per cell, much faster than DOM divs)
  const gridBg = `repeating-linear-gradient(
    to right,
    transparent,
    transparent ${cellWidth - 1}px,
    rgba(203,213,225,0.65) ${cellWidth - 1}px,
    rgba(203,213,225,0.65) ${cellWidth}px
  )`

  return (
    <div
      className="flex group"
      style={{ borderBottom: '1px solid rgba(203,213,225,0.9)' }}
    >
      {/* ── Sticky room label ── */}
      <div
        className="flex-shrink-0 border-r-2 border-slate-200 bg-white px-3 py-2 flex flex-col justify-center gap-1"
        style={{
          width: ROOM_LABEL_WIDTH,
          minHeight: totalRowHeight,
          position: 'sticky',
          left: 0,
          zIndex: 3,
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: status.color }}
            title={status.label}
          />
          <span className="font-semibold text-slate-800 text-sm leading-tight truncate">
            {room.name}
          </span>
        </div>

        <div className="flex items-center gap-2 ml-4">
          <span className="flex items-center gap-1 text-[11px] text-slate-400">
            <Icon size={11} />
            {room.type}
          </span>
          {room.tags.slice(0, 1).map((tag) => (
            <span
              key={tag}
              className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        {isDorm && room.beds.length > 0 && (
          <div className="flex flex-col gap-px ml-4 mt-1">
            {room.beds.map((bed) => (
              <span key={bed.id} className="text-[10px] text-slate-400 leading-tight">
                {bed.label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── Timeline area ── */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {bedGroups.map(({ bed, reservations: rowReservations }, rowIndex) => (
          <Droppable
            key={bed ? bed.id : room.id}
            droppableId={bed ? `${room.id}::${bed.id}` : room.id}
            direction="horizontal"
          >
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="relative"
                style={{
                  height: ROW_HEIGHT,
                  width: totalWidth,
                  borderBottom: rowIndex < bedGroups.length - 1 ? '1px solid rgba(203,213,225,0.5)' : 'none',
                  backgroundColor: snapshot.isDraggingOver
                    ? 'rgba(255,107,53,0.07)'
                    : '#F8F9FA',
                  backgroundImage: snapshot.isDraggingOver ? 'none' : gridBg,
                }}
              >
                {/* Today column highlight */}
                {todayColIndex >= 0 && (
                  <div
                    className="absolute top-0 bottom-0 pointer-events-none"
                    style={{
                      left: todayColIndex * cellWidth,
                      width: cellWidth,
                      backgroundColor: 'rgba(255,107,53,0.06)',
                    }}
                  />
                )}

                {/* Reservations */}
                {rowReservations.map((res, idx) => {
                  const pos = getReservationPosition(res, dates, cellWidth)
                  if (!pos) return null
                  return (
                    <ReservationBlock
                      key={res.id}
                      reservation={res}
                      index={idx}
                      position={pos}
                      onSelect={onSelect}
                      rowHeight={ROW_HEIGHT}
                    />
                  )
                })}

                <div style={{ display: 'none' }}>{provided.placeholder}</div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </div>
  )
}
