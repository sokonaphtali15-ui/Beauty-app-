import { useEffect, useState } from 'react'
import api from '../api/axios.js'

export default function UserDashboard() {
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    async function load() {
      const { data } = await api.get('/bookings/me')
      setBookings(data)
    }
    load()
  }, [])

  return (
    <div className="container">
      <h2>My upcoming bookings</h2>
      {bookings.length === 0 ? <p>No upcoming bookings.</p> : (
        <ul className="list">
          {bookings.map(b => (
            <li key={b._id}>
              <strong>{b.provider?.displayName}</strong> — {new Date(b.scheduledAt).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}