import {
  addDays,
  subDays,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  differenceInDays,
  format,
  isToday,
  isSameDay,
  parseISO,
} from 'date-fns'

export { isToday, isSameDay, format, parseISO, addDays, subDays, differenceInDays }

// Continuous timeline: today is always at index `daysBefore`
export function getContinuousDates(daysBefore = 60, daysAfter = 150) {
  const today = new Date()
  return eachDayOfInterval({ start: subDays(today, daysBefore), end: addDays(today, daysAfter) })
}

// Group a date array into consecutive month segments for the month label strip
export function groupByMonth(dates) {
  const groups = []
  dates.forEach((date, i) => {
    const label = format(date, 'MMMM yyyy')
    const last = groups[groups.length - 1]
    if (!last || last.label !== label) {
      groups.push({ label, startIndex: i, count: 1 })
    } else {
      last.count++
    }
  })
  return groups
}

export function daysBetween(dateA, dateB) {
  const a = typeof dateA === 'string' ? parseISO(dateA) : dateA
  const b = typeof dateB === 'string' ? parseISO(dateB) : dateB
  return differenceInDays(b, a)
}

export function formatDisplayDate(date, view) {
  if (view === 'weekly') {
    return {
      day: format(date, 'EEE'),
      date: format(date, 'd'),
      month: format(date, 'MMM'),
    }
  }
  return {
    day: format(date, 'EEEEE'),
    date: format(date, 'd'),
    month: format(date, 'MMM'),
  }
}

// Parse a date string as LOCAL midnight — avoids UTC-offset issues with
// Airtable's bare "YYYY-MM-DD" strings (parseISO treats those as UTC).
// Also handles Airtable datetime strings like "2026-04-04T00:00:00.000Z".
export function parseDateLocal(dateStr) {
  if (!dateStr) return null
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function getReservationPosition(reservation, dates, cellWidth) {
  if (!reservation.checkIn || !reservation.checkOut) return null

  const checkIn = parseDateLocal(reservation.checkIn)
  const checkOut = parseDateLocal(reservation.checkOut)
  if (!checkIn || !checkOut) return null

  const startDate = dates[0]
  const endDate = dates[dates.length - 1]

  // Skip reservations entirely outside the visible range
  if (checkOut <= startDate || checkIn > addDays(endDate, 1)) return null

  const clampedStart = checkIn < startDate ? startDate : checkIn
  const clampedEnd = checkOut > addDays(endDate, 1) ? addDays(endDate, 1) : checkOut

  const offset = differenceInDays(clampedStart, startDate)
  const duration = differenceInDays(clampedEnd, clampedStart)

  if (duration <= 0) return null

  return {
    left: offset * cellWidth,
    width: duration * cellWidth,
    isClippedLeft: checkIn < startDate,
    isClippedRight: checkOut > addDays(endDate, 1),
  }
}

export function getTodayCheckIns(reservations) {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  // Compare only the date part to handle datetime strings from Airtable
  return reservations.filter((r) => r.checkIn && r.checkIn.slice(0, 10) === todayStr)
}

export function getTodayCheckOuts(reservations) {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  return reservations.filter((r) => r.checkOut && r.checkOut.slice(0, 10) === todayStr)
}
