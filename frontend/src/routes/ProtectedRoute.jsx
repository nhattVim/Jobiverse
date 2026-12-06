import { Navigate } from 'react-router-dom'
import { UserContext } from '../contexts/UserContext'
import { useContext } from 'react'
import { ROUTES } from './routePaths'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useContext(UserContext)
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? ROUTES.ADMIN : ROUTES.HOME} replace />
  }
  return children
}

export default ProtectedRoute
