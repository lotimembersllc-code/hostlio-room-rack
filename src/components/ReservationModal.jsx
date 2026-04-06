import { X, User, Mail, Phone, Calendar, Tag, DollarSign, MessageSquare, LogIn, LogOut } from 'lucide-react'
import { PLATFORMS, ROOM_STATUSES, mockRooms } from '../data/mockData'
import { format, parseISO, daysBetween } from '../utils/dateUtils'

export default function ReservationModal({ reservation, rooms, onClose }) {
  if (!reservation) return null

  const platform = PLATFORMS[reservation.platform] || PLATFORMS.direct
  const room = rooms.find((r) => r.id === reservation.roomId)
  const nights = daysBetween(reservation.checkIn, reservation.checkOut)

  const STATUS_STYLES = {
    confirmed: 'bg-blue-100 text-blue-700',
    checked_in: 'bg-green-100 text-green-700',
    checked_out: 'bg-slate-100 text-slate-600',
    cancelled: 'bg-red-100 text-red-700',
    no_show: 'bg-orange-100 text-orange-700',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 pb-4" style={{ backgroundColor: platform.color }}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-white/70 uppercase tracking-wide">
                {platform.label}
              </span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[reservation.status] || 'bg-white/20 text-white'}`}
              >
                {reservation.status.replace('_', ' ')}
              </span>
            </div>
            <h2 className="text-lg font-bold text-white leading-tight">
              {reservation.guestName}
            </h2>
            {room && (
              <p className="text-white/80 text-sm mt-0.5">
                {room.name} · {room.type}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-50 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-green-600 mb-1">
                <LogIn size={14} />
                <span className="text-xs font-semibold uppercase tracking-wide">Check In</span>
              </div>
              <p className="text-slate-800 font-bold text-sm">
                {format(parseISO(reservation.checkIn), 'EEE, MMM d yyyy')}
              </p>
            </div>
            <div className="bg-red-50 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-red-500 mb-1">
                <LogOut size={14} />
                <span className="text-xs font-semibold uppercase tracking-wide">Check Out</span>
              </div>
              <p className="text-slate-800 font-bold text-sm">
                {format(parseISO(reservation.checkOut), 'EEE, MMM d yyyy')}
              </p>
            </div>
          </div>

          {/* Stats row */}
          <div className="flex gap-3">
            <div className="flex-1 text-center bg-slate-50 rounded-xl py-2.5">
              <p className="text-2xl font-bold text-slate-800">{nights}</p>
              <p className="text-xs text-slate-500">Night{nights !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex-1 text-center bg-slate-50 rounded-xl py-2.5">
              <p className="text-2xl font-bold text-slate-800">{reservation.guests}</p>
              <p className="text-xs text-slate-500">Guest{reservation.guests !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex-1 text-center bg-slate-50 rounded-xl py-2.5">
              <p className="text-2xl font-bold" style={{ color: platform.color }}>
                ${reservation.totalAmount}
              </p>
              <p className="text-xs text-slate-500">{reservation.currency}</p>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-2">
            {reservation.guestEmail && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Mail size={14} className="text-slate-400 flex-shrink-0" />
                <a
                  href={`mailto:${reservation.guestEmail}`}
                  className="hover:text-brand-orange truncate"
                >
                  {reservation.guestEmail}
                </a>
              </div>
            )}
            {reservation.guestPhone && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Phone size={14} className="text-slate-400 flex-shrink-0" />
                <a href={`tel:${reservation.guestPhone}`} className="hover:text-brand-orange">
                  {reservation.guestPhone}
                </a>
              </div>
            )}
          </div>

          {/* Notes */}
          {reservation.notes && (
            <div className="flex gap-2.5 text-sm text-slate-600 bg-amber-50 rounded-xl p-3">
              <MessageSquare size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <p>{reservation.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
          <button
            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors"
            style={{ backgroundColor: '#FF6B35' }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = '#E55520')}
            onMouseLeave={(e) => (e.target.style.backgroundColor = '#FF6B35')}
          >
            Edit Reservation
          </button>
        </div>
      </div>
    </div>
  )
}
