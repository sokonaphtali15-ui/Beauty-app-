import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role })
      login(data.user, data.token)
      navigate(role === 'provider' ? '/provider' : '/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="container form">
      <h2>Create account</h2>
      <form onSubmit={onSubmit}>
        <label>Name
          <input value={name} onChange={(e)=>setName(e.target.value)} required />
        </label>
        <label>Email
          <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
        </label>
        <label>Role
          <select value={role} onChange={(e)=>setRole(e.target.value)}>
            <option value="user">User</option>
            <option value="provider">Service Provider</option>
          </select>
        </label>
        {error && <div className="error">{error}</div>}
        <button className="btn primary" type="submit">Sign up</button>
      </form>
    </div>
  )
}