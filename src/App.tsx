import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import DangNhap from './pages/DangNhap'
import TrangChu from './pages/TrangChu'
import {
  AdminSessionUser,
  clearAuthSession,
  getAuthSession,
  saveAuthSession,
} from './utils/authSession'

// Route bảo vệ: chưa đăng nhập trong phiên hiện tại → chuyển thẳng về /dang-nhap
function ProtectedRoute({
  user,
  children,
}: {
  user: AdminSessionUser | null
  children: React.ReactNode
}) {
  const activeUser = user || getAuthSession()
  return activeUser ? <>{children}</> : <Navigate to="/dang-nhap" replace />
}

function App() {
  const [authUser, setAuthUser] = useState<AdminSessionUser | null>(() => getAuthSession())

  const handleLogin = (user: AdminSessionUser) => {
    saveAuthSession(user)
    setAuthUser(user)
  }

  const handleLogout = () => {
    clearAuthSession()
    setAuthUser(null)
  }

  return (
    <Routes>
      <Route
        path="/dang-nhap"
        element={<DangNhap onLogin={handleLogin} />}
      />
      <Route
        path="/login"
        element={<DangNhap onLogin={handleLogin} />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute user={authUser}>
            <TrangChu sessionUser={authUser} onLogoutSession={handleLogout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/:pageId"
        element={
          <ProtectedRoute user={authUser}>
            <TrangChu sessionUser={authUser} onLogoutSession={handleLogout} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
