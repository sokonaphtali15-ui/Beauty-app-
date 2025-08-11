import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios.js'

export default function ProviderDetail() {
  const { id } = useParams()
  const [provider, setProvider] = useState(null)
  const [reviews, setReviews] = useState([])
  const [scheduledAt, setScheduledAt] = useState('')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')

  useEffect(() => {
    async function load() {
      const { data } = await api.get(`/providers/${id}`)
      setProvider(data.provider)
      setReviews(data.reviews)
    }
    load()
  }, [id])

  async function book(e) {
    e.preventDefault()
    setMessage('')
    try {
      await api.post('/bookings', { providerId: id, scheduledAt, notes })
      setMessage('Booking created!')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to book')
    }
  }

  async function submitReview(e) {
    e.preventDefault()
    setMessage('')
    try {
      await api.post('/reviews', { providerId: id, rating: Number(reviewRating), comment: reviewComment })
      const { data } = await api.get(`/providers/${id}`)
      setProvider(data.provider)
      setReviews(data.reviews)
      setReviewComment('')
      setReviewRating(5)
      setMessage('Review submitted!')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to submit review')
    }
  }

  if (!provider) return <div className="container"><p>Loading...</p></div>

  return (
    <div className="container">
      <div className="provider-hero">
        <img src={provider.photoUrl || 'https://via.placeholder.com/300x200?text=Provider'} alt={provider.displayName} />
        <div>
          <h2>{provider.displayName}</h2>
          <p className="muted">{provider.categories?.join(', ')}</p>
          <p>{provider.description}</p>
          <p>Base price: ${provider.basePrice?.toFixed(2)}</p>
          <p>⭐ {provider.averageRating?.toFixed(1)} ({provider.totalReviews})</p>
        </div>
      </div>

      <h3>Book an appointment</h3>
      <form className="form-inline" onSubmit={book}>
        <input type="datetime-local" value={scheduledAt} onChange={(e)=>setScheduledAt(e.target.value)} required />
        <input placeholder="Notes (optional)" value={notes} onChange={(e)=>setNotes(e.target.value)} />
        <button className="btn primary" type="submit">Book</button>
      </form>
      {message && <div className="info">{message}</div>}

      <h3>Reviews</h3>
      <div className="reviews">
        {reviews.length === 0 ? <p>No reviews yet.</p> : reviews.map(r => (
          <div className="review" key={r._id}>
            <div>⭐ {r.rating}</div>
            <p>{r.comment}</p>
            <span className="muted">{new Date(r.createdAt).toLocaleString()}</span>
          </div>
        ))}
      </div>

      <h4>Leave a review</h4>
      <form className="form-inline" onSubmit={submitReview}>
        <select value={reviewRating} onChange={(e)=>setReviewRating(e.target.value)}>
          {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <input placeholder="Comment" value={reviewComment} onChange={(e)=>setReviewComment(e.target.value)} />
        <button className="btn" type="submit">Submit</button>
      </form>
    </div>
  )
}