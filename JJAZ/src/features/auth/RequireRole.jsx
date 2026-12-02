import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../assets/context/useAuth.js'

function RequireRole({ allowedRoles }) {
  const { user, profile, loading, authError } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div
        className="mx-auto min-h-[50vh] max-w-7xl px-5 py-16 text-slate-700 sm:px-8"
        role="status"
        aria-live="polite"
      >
        Checking your sign-in…
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  if (authError || !profile) {
    return (
      <div
        className="mx-auto min-h-[50vh] max-w-7xl px-5 py-16 sm:px-8"
        role="alert"
      >
        <h1 className="text-2xl font-bold text-[#49316F]">
          We could not verify your account
        </h1>
        <p className="mt-3 leading-7 text-slate-700">
          {authError || 'Your account profile is not available.'}
        </p>
      </div>
    )
  }

  if (!allowedRoles.includes(profile.role)) {
    return (
      <Navigate
        to={
          profile.role === 'admin'
            ? '/admin/dashboard'
            : '/beneficiary/dashboard'
        }
        replace
      />
    )
  }

  return <Outlet />
}

export default RequireRole
