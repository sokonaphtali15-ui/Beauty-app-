import { useEffect, useState } from 'react'
import api from '../api/axios.js'

export default function ProviderDashboard() {
  const [profile, setProfile] = useState({ displayName: '', categories: [], description: '', basePrice: 0, location: '', photoUrl: '' })
  const [availability, setAvailability] = useState([])
  const [message, setMessage] = useState('')
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/providers/me/profile')
        setProfile({
          displayName: data.displayName || '',
          categories: data.categories || [],
          description: data.description || '',
          basePrice: data.basePrice || 0,
          location: data.location || '',
          photoUrl: data.photoUrl || ''
        })
        setAvailability(data.availabilitySlots || [])
      } catch {}

      try {
        const { data: b } = await api.get('/bookings/provider/me')
        setBookings(b)
      } catch {}
    }
    load()
  }, [])

  function updateField(field, value) {
    setProfile((p) => ({ ...p, [field]: value }))
  }

  async function saveProfile(e) {
    e.preventDefault()
    setMessage('')
    try {
      const { data } = await api.post('/providers/me', profile)
      setMessage('Profile saved')
      if (data.availabilitySlots) setAvailability(data.availabilitySlots)
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save profile')
    }
  }

  async function saveAvailability(e) {
    e.preventDefault()
    setMessage('')
    try {
      await api.post('/providers/me/availability', { availabilitySlots: availability })
      setMessage('Availability updated')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update availability')
    }
  }

  function addSlot() {
    const iso = new Date(Date.now() + 24*3600*1000).toISOString()
    setAvailability((a) => [...a, iso])
  }

  return (
    <div className="container">
      <h2>Provider dashboard</h2>
      {message && <div className="info">{message}</div>}

      <h3>Profile</h3>
      <form className="form" onSubmit={saveProfile}>
        <label>Display name
          <input value={profile.displayName} onChange={(e)=>updateField('displayName', e.target.value)} required />
        </label>
        <label>Photo URL
          <input value={profile.photoUrl} onChange={(e)=>updateField('photoUrl', e.target.value)} />
        </label>
        <label>Categories (comma separated)
          <input value={profile.categories.join(', ')} onChange={(e)=>updateField('categories', e.target.value.split(',').map(s=>s.trim()).filter(Boolean))} />
        </label>
        <label>Description
          <textarea value={profile.description} onChange={(e)=>updateField('description', e.target.value)} />
        </label>
        <label>Base price
          <input type="number" step="0.01" value={profile.basePrice} onChange={(e)=>updateField('basePrice', Number(e.target.value))} />
        </label>
        <label>Location
          <input value={profile.location} onChange={(e)=>updateField('location', e.target.value)} />
        </label>
        <button className="btn primary" type="submit">Save profile</button>
      </form>

      <h3>Availability</h3>
      <form className="form" onSubmit={saveAvailability}>
        <button type="button" className="btn" onClick={addSlot}>Add slot (example)</button>
        <ul className="list">
          {availability.map((s, i) => (
            <li key={i}>
              <input style={{width: '100%'}} value={s} onChange={(e)=>{
                const v = e.target.value
                setAvailability((arr) => arr.map((x, idx) => idx === i ? v : x))
              }} />
              <button type="button" className="btn danger" onClick={() => setAvailability((arr)=>arr.filter((_, idx)=>idx!==i))}>Remove</button>
            </li>
          ))}
        </ul>
        <button className="btn primary" type="submit">Save availability</button>
      </form>

      <h3>Upcoming bookings</h3>
      {bookings.length === 0 ? <p>No upcoming bookings.</p> : (
        <ul className="list">
          {bookings.map(b => (
            <li key={b._id}>
              {new Date(b.scheduledAt).toLocaleString()} — {b.user?.name || 'Client'}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}