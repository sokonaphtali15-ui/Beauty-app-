import { Link } from 'react-router-dom'

const categories = ['braiding', 'makeup', 'nails', 'haircut', 'lashes']

export default function Home() {
  return (
    <div className="container">
      <h1>Find local beauty services</h1>
      <div className="grid cats">
        {categories.map((c) => (
          <Link key={c} to={`/providers?category=${c}`} className="cat">
            <div className="cat-inner">
              <span className="cat-name">{c}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}