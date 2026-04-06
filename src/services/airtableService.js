import axios from 'axios'

const BASE_URL = 'https://api.airtable.com/v0'
const baseId = import.meta.env.VITE_AIRTABLE_BASE_ID

function getHeaders() {
  return {
    Authorization: `Bearer ${import.meta.env.VITE_AIRTABLE_TOKEN}`,
    'Content-Type': 'application/json',
  }
}

export function isConfigured() {
  return !!(baseId && import.meta.env.VITE_AIRTABLE_TOKEN)
}

// Normalize status strings: "Out of Order" → "out_of_order"
function normalizeStatus(raw) {
  if (!raw) return 'clean'
  return raw.toLowerCase().trim().replace(/\s+/g, '_')
}

// Normalize platform strings: "Booking.com" → "booking"
function normalizePlatform(raw) {
  if (!raw) return 'direct'
  const lower = raw.toLowerCase().trim()
  if (lower.includes('booking')) return 'booking'
  if (lower.includes('airbnb')) return 'airbnb'
  if (lower.includes('expedia')) return 'expedia'
  if (lower.includes('agoda')) return 'agoda'
  return 'direct'
}

// Normalize date fields from Airtable.
// Airtable "Date" fields return "YYYY-MM-DD".
// "Date and Time" fields return "YYYY-MM-DDTHH:mm:ss.sssZ".
// We keep only the YYYY-MM-DD part so parseDateLocal() works correctly.
function normalizeDate(raw) {
  if (!raw) return ''
  const match = String(raw).match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : ''
}

function mapRoom(record) {
  const f = record.fields
  const roomNumber = f['Room Number'] != null ? String(f['Room Number']).trim() : record.id
  const type = (f['Room Type'] || 'Standard').trim()
  const bedCount = Number(f['Bed Count']) || 0
  const isDorm = type.toLowerCase().includes('dorm')

  const beds = isDorm
    ? Array.from({ length: bedCount }, (_, i) => ({
        id: `${record.id}-bed-${i + 1}`,
        label: `Bed ${i + 1}`,
      }))
    : []

  return {
    id: record.id,
    roomNumber,
    name: roomNumber,
    type,
    floor: Number(f['Floor']) || 1,
    capacity: isDorm ? bedCount : bedCount || 2,
    status: normalizeStatus(f['Status']),
    beds,
    tags: [],
    notes: f['Notes'] || '',
  }
}

function mapReservation(record) {
  const f = record.fields

  // Room Number can be a linked-record array or a plain text/number field
  const roomNumberRaw = f['Room Number']
  const roomId = Array.isArray(roomNumberRaw) ? roomNumberRaw[0] : null
  const roomNumber =
    !Array.isArray(roomNumberRaw) && roomNumberRaw != null
      ? String(roomNumberRaw).trim()
      : null

  const checkIn = normalizeDate(f['Check-in Date'])
  const checkOut = normalizeDate(f['Check-out Date'])

  return {
    id: record.id,
    reservationId: f['Reservation ID'] || record.id,
    roomId,
    roomNumber,
    bedId: null,
    guestName:
      (f['Guest Name'] || f['guest name'] || f['GuestName'] || f['Name'] || '').trim() ||
      'Unknown Guest',
    guestEmail: '',
    guestPhone: '',
    checkIn,
    checkOut,
    platform: normalizePlatform(f['Platform']),
    guests: 1,
    status: normalizeStatus(f['Status'] || 'confirmed'),
    notes: f['Notes'] || '',
    totalAmount: Number(f['Total Price']) || 0,
    currency: 'USD',
  }
}

// Log raw Airtable field names/values to help with debugging
function debugRawRecord(label, record) {
  console.log(`[Airtable] ${label} record.id=${record.id}`, record.fields)
}

// Fetch all records, following Airtable's offset-based pagination
async function fetchAllRecords(tableName) {
  const url = `${BASE_URL}/${baseId}/${encodeURIComponent(tableName)}`
  const records = []
  let offset = undefined
  let page = 1

  do {
    const params = offset ? { offset } : {}
    const response = await axios.get(url, { headers: getHeaders(), params })
    const batch = response.data.records || []
    records.push(...batch)
    console.log(`[Airtable] ${tableName} page ${page}: ${batch.length} records`)
    offset = response.data.offset
    page++
  } while (offset)

  return records
}

export async function fetchRooms() {
  if (!isConfigured()) throw new Error('Airtable not configured')
  const records = await fetchAllRecords('Rooms')

  // Log the first record's raw fields so we can verify field names
  if (records.length > 0) debugRawRecord('Rooms[0]', records[0])

  return records.map(mapRoom)
}

export async function fetchReservations() {
  if (!isConfigured()) throw new Error('Airtable not configured')
  const records = await fetchAllRecords('Reservations')

  // Log the first record's raw fields so we can verify field names
  if (records.length > 0) debugRawRecord('Reservations[0]', records[0])

  const mapped = records.map(mapReservation)

  // Warn about any reservations with missing dates after mapping
  const missingDates = mapped.filter((r) => !r.checkIn || !r.checkOut)
  if (missingDates.length > 0) {
    console.warn(
      `[Airtable] ⚠️ ${missingDates.length} reservation(s) have missing Check-in/Check-out dates:`,
      missingDates.map((r) => ({ id: r.id, checkIn: r.checkIn, checkOut: r.checkOut }))
    )
  }

  return mapped
}

export async function updateReservationRoom(reservationId, newRoomId) {
  if (!isConfigured()) throw new Error('Airtable not configured')
  const url = `${BASE_URL}/${baseId}/Reservations/${reservationId}`
  const response = await axios.patch(
    url,
    { fields: { 'Room Number': [newRoomId] } },
    { headers: getHeaders() }
  )
  return mapReservation(response.data)
}
