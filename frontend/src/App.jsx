import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import NavBar from './components/NavBar.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ProvidersList from './pages/ProvidersList.jsx'
import ProviderDetail from './pages/ProviderDetail.jsx'
import UserDashboard from './pages/UserDashboard.jsx'
import ProviderDashboard from './pages/ProviderDashboard.jsx'

function Protected({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <NavBar />
        <div className="content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/providers" element={<ProvidersList />} />
            <Route path="/providers/:id" element={<ProviderDetail />} />
            <Route path="/dashboard" element={<Protected><UserDashboard /></Protected>} />
            <Route path="/provider" element={<Protected roles={["provider"]}><ProviderDashboard /></Protected>} />
          </Routes>
        </div>
      </div>
    </AuthProvider>
  )
}