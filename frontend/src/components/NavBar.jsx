import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function NavBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function onLogout() {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="brand">BeautyLocal</Link>
        <Link to="/providers">Browse</Link>
      </div>
      <div className="nav-right">
        {user ? (
          <>
            {user.role === 'provider' ? (
              <Link to="/provider">Provider</Link>
            ) : (
              <Link to="/dashboard">My Bookings</Link>
            )}
            <button className="btn" onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  )
}