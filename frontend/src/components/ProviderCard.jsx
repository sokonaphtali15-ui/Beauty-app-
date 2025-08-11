import { Link } from 'react-router-dom'

export default function ProviderCard({ provider }) {
  return (
    <div className="card">
      <img src={provider.photoUrl || 'https://via.placeholder.com/300x200?text=Provider'} alt={provider.displayName} />
      <div className="card-body">
        <h3>{provider.displayName}</h3>
        <p className="muted">{provider.categories?.join(', ')}</p>
        <p>{provider.description?.slice(0, 80)}</p>
        <div className="card-footer">
          <span>${provider.basePrice?.toFixed(2)}</span>
          <span>⭐ {provider.averageRating?.toFixed(1)} ({provider.totalReviews})</span>
        </div>
        <Link to={`/providers/${provider._id}`} className="btn primary">View</Link>
      </div>
    </div>
  )
}