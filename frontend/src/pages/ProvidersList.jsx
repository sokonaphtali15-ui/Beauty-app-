import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import api from '../api/axios.js'
import ProviderCard from '../components/ProviderCard.jsx'

function useQuery() {
  const { search } = useLocation()
  return Object.fromEntries(new URLSearchParams(search))
}

export default function ProvidersList() {
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const query = useQuery()
  const category = query.category

  useEffect(() => {
    async function load() {
      setLoading(true)
      const params = {}
      if (category) params.category = category
      if (q) params.q = q
      const { data } = await api.get('/providers', { params })
      setProviders(data)
      setLoading(false)
    }
    load()
  }, [category, q])

  return (
    <div className="container">
      <h2>Browse providers {category ? `- ${category}` : ''}</h2>
      <input placeholder="Search providers" value={q} onChange={(e)=>setQ(e.target.value)} />
      {loading ? <p>Loading...</p> : (
        <div className="grid cards">
          {providers.map((p) => <ProviderCard key={p._id} provider={p} />)}
        </div>
      )}
    </div>
  )
}