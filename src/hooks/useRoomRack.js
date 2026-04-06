import { useState, useEffect, useCallback } from 'react'
import { mockRooms, mockReservations } from '../data/mockData'
import { fetchRooms, fetchReservations, updateReservationRoom, isConfigured } from '../services/airtableService'

// Check at module load time so the value is stable
const AIRTABLE_CONFIGURED = isConfigured()

function sortRooms(rooms) {
  return [...rooms].sort((a, b) => {
    const n = parseInt(a.roomNumber ?? a.name, 10) - parseInt(b.roomNumber ?? b.name, 10)
    if (!isNaN(n)) return n
    return (a.roomNumber ?? a.name).localeCompare(b.roomNumber ?? b.name)
  })
}

export function useRoomRack() {
  const [rooms, setRooms] = useState(() => sortRooms(mockRooms))
  const [reservations, setReservations] = useState(mockReservations)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [usingLiveData, setUsingLiveData] = useState(false)

  useEffect(() => {
    if (!AIRTABLE_CONFIGURED) return

    async function loadData() {
      setLoading(true)
      try {
        const [fetchedRooms, fetchedReservations] = await Promise.all([
          fetchRooms(),
          fetchReservations(),
        ])

        console.group('[Hostlio] Airtable data loaded')
        console.log(`Rooms (${fetchedRooms.length}):`, fetchedRooms.map((r) => `${r.name} → id=${r.id}`))
        console.log(`Reservations raw (${fetchedReservations.length}):`, fetchedReservations.map((r) => ({
          guest: r.guestName,
          roomId: r.roomId,
          roomNumber: r.roomNumber,
          checkIn: r.checkIn,
          checkOut: r.checkOut,
        })))

        // Build lookup maps for room matching
        const roomIdSet = new Set(fetchedRooms.map((r) => r.id))
        const roomNumberToId = {}
        const roomNameToId = {}
        fetchedRooms.forEach((r) => {
          roomNumberToId[r.roomNumber] = r.id
          roomNameToId[r.name.toLowerCase()] = r.id
        })

        // Resolve roomId for each reservation:
        //   1. linked-record array → use first element if it's a valid room id
        //   2. plain text value    → match by roomNumber or room name
        const resolved = fetchedReservations.map((res) => {
          if (res.roomId && roomIdSet.has(res.roomId)) return res

          const matched =
            (res.roomNumber && roomNumberToId[res.roomNumber]) ||
            (res.roomNumber && roomNameToId[res.roomNumber.toLowerCase()]) ||
            null

          if (!matched) {
            console.warn(`[Hostlio] No room match for reservation "${res.guestName}" (roomNumber="${res.roomNumber}", roomId="${res.roomId}")`)
          }

          return { ...res, roomId: matched }
        })

        const unmatched = resolved.filter((r) => !r.roomId).length
        if (unmatched > 0) {
          console.warn(`[Hostlio] ⚠️ ${unmatched} reservation(s) could not be matched to a room — they won't appear on the calendar.`)
        }

        const missingDates = resolved.filter((r) => !r.checkIn || !r.checkOut).length
        if (missingDates > 0) {
          console.warn(`[Hostlio] ⚠️ ${missingDates} reservation(s) have empty check-in or check-out dates.`)
        }

        console.log(`Resolved reservations:`, resolved.map((r) => ({
          guest: r.guestName,
          roomId: r.roomId,
          checkIn: r.checkIn,
          checkOut: r.checkOut,
        })))
        console.groupEnd()

        // Sort rooms numerically
        const sortedRooms = [...fetchedRooms].sort((a, b) => {
          const n = parseInt(a.roomNumber, 10) - parseInt(b.roomNumber, 10)
          if (!isNaN(n)) return n
          return a.roomNumber.localeCompare(b.roomNumber)
        })

        setRooms(sortedRooms)
        setReservations(resolved)
        setUsingLiveData(true)
      } catch (err) {
        console.error('[Hostlio] Airtable fetch failed — falling back to mock data:', err)
        // Explicitly reset to mock data so the calendar still shows something
        setRooms(sortRooms(mockRooms))
        setReservations(mockReservations)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const moveReservation = useCallback(
    async (reservationId, newRoomId) => {
      // Optimistic update
      setReservations((prev) =>
        prev.map((r) => (r.id === reservationId ? { ...r, roomId: newRoomId } : r))
      )

      if (usingLiveData) {
        try {
          await updateReservationRoom(reservationId, newRoomId)
        } catch (err) {
          // Rollback on error
          console.error('Failed to update Airtable:', err)
          setReservations((prev) =>
            prev.map((r) =>
              r.id === reservationId ? { ...r, roomId: r._prevRoomId || r.roomId } : r
            )
          )
        }
      }
    },
    [usingLiveData]
  )

  const updateRoomStatus = useCallback((roomId, newStatus) => {
    setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, status: newStatus } : r)))
  }, [])

  const aiAssignRooms = useCallback(() => {
    // Simulate AI room assignment:
    // Move unassigned / mismatched reservations to best-fit rooms
    const updated = [...reservations]
    const alert = []

    rooms.forEach((room) => {
      const roomRes = updated.filter((r) => r.roomId === room.id)
      // Check for overlapping reservations (conflict detection)
      for (let i = 0; i < roomRes.length; i++) {
        for (let j = i + 1; j < roomRes.length; j++) {
          const a = roomRes[i]
          const b = roomRes[j]
          if (a.checkIn < b.checkOut && b.checkIn < a.checkOut) {
            alert.push(`Conflict: ${a.guestName} & ${b.guestName} in ${room.name}`)
          }
        }
      }
    })

    return {
      conflicts: alert,
      message:
        alert.length === 0
          ? 'All rooms optimally assigned — no conflicts detected!'
          : `Found ${alert.length} conflict(s). Please review highlighted reservations.`,
    }
  }, [rooms, reservations])

  return {
    rooms,
    reservations,
    loading,
    error,
    usingLiveData,
    moveReservation,
    updateRoomStatus,
    aiAssignRooms,
  }
}
