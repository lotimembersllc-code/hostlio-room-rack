import { Draggable } from '@hello-pangea/dnd'
import { ArrowRight, ArrowLeft, User } from 'lucide-react'
import { PLATFORMS } from '../data/mockData'
import { parseISO, isToday } from '../utils/dateUtils'

export default function ReservationBlock({ reservation, index, position, onSelect, rowHeight }) {
  const platform = PLATFORMS[reservation.platform] || PLATFORMS.direct
  const checkInDate = parseISO(reservation.checkIn)
  const checkOutDate = parseISO(reservation.checkOut)
  const isCheckInToday = isToday(checkInDate)
  const isCheckOutToday = isToday(checkOutDate)

  const PAD = 3

  return (
    <Draggable draggableId={reservation.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(reservation)
          }}
          className={`reservation-block absolute rounded-md cursor-pointer select-none overflow-hidden flex items-center ${
            snapshot.isDragging ? 'reservation-dragging shadow-2xl ring-2 ring-white' : ''
          }`}
          style={{
            left: position.left + PAD,
            top: PAD,
            width: Math.max(position.width - PAD * 2, 10),
            height: rowHeight - PAD * 2,
            backgroundColor: platform.color,
            ...provided.draggableProps.style,
          }}
          title={`${reservation.guestName} | ${reservation.checkIn} → ${reservation.checkOut}`}
        >
          {/* Clipped left indicator */}
          {position.isClippedLeft && (
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-white/30" />
          )}

          {/* Check-in arrow badge (green) */}
          {isCheckInToday && !position.isClippedLeft && (
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-5 flex items-center justify-center rounded-r z-10"
              style={{ backgroundColor: '#22c55e' }}
              title="Check-in today"
            >
              <ArrowRight size={9} className="text-white" strokeWidth={3} />
            </div>
          )}

          {/* Check-out arrow badge (orange) */}
          {isCheckOutToday && !position.isClippedRight && (
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-5 flex items-center justify-center rounded-l z-10"
              style={{ backgroundColor: '#FF6B35' }}
              title="Check-out today"
            >
              <ArrowLeft size={9} className="text-white" strokeWidth={3} />
            </div>
          )}

          {/* Content */}
          <div className="flex items-center gap-1.5 px-2 min-w-0 w-full">
            {/* Platform pill */}
            <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-white/60" />

            <span className="text-white text-xs font-semibold truncate flex-1 leading-tight">
              {reservation.guestName}
            </span>

            {position.width > 90 && (
              <div className="flex items-center gap-1 flex-shrink-0">
                {isCheckInToday && (
                  <ArrowRight size={10} style={{ color: '#86efac' }} strokeWidth={2.5} />
                )}
                {isCheckOutToday && (
                  <ArrowLeft size={10} style={{ color: '#fdba74' }} strokeWidth={2.5} />
                )}
                <span className="text-white/70 text-[10px] flex items-center gap-0.5">
                  <User size={8} />
                  {reservation.guests}
                </span>
              </div>
            )}
          </div>

          {/* Clipped right indicator */}
          {position.isClippedRight && (
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30" />
          )}
        </div>
      )}
    </Draggable>
  )
}
