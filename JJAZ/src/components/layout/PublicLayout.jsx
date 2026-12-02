import { useState } from 'react'
import { HeartHandshake, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../assets/context/useAuth.js'
import {
  SUPABASE_CONFIGURATION_MESSAGE,
  supabase,
} from '../../assets/context/services/supabase.js'

const navigation = [
  { to: '/about-us', label: 'About Us' },
  { to: '/opportunities', label: 'Opportunities' },
  { to: '/skills-training', label: 'Skills & Training' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/success-stories', label: 'Success Stories' },
  { to: '/contact-us', label: 'Contact Us' },
]

function PublicLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [actionError, setActionError] = useState('')
  const { user, profile } = useAuth()
  const dashboardPath =
    profile?.role === 'admin' ? '/admin/dashboard' : '/beneficiary/dashboard'

  function closeMenu() {
    setIsMenuOpen(false)
  }

  async function handleSignOut() {
    setActionError('')

    if (!supabase) {
      setActionError(SUPABASE_CONFIGURATION_MESSAGE)
      return
    }

    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        setActionError(error.message)
        return
      }

      closeMenu()
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'An unexpected sign-out error occurred.',
      )
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#242424]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-white px-4 py-3 text-[#242424] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <header className="relative z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-[#49316F]"
            aria-label="AbilityConnect home"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-[#49316F] text-white">
              <HeartHandshake aria-hidden="true" size={22} />
            </span>
            AbilityConnect
          </Link>

          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg border border-slate-300 text-[#49316F] lg:hidden"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-controls="primary-navigation"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? (
              <X aria-hidden="true" size={22} />
            ) : (
              <Menu aria-hidden="true" size={22} />
            )}
          </button>

          <nav
            id="primary-navigation"
            aria-label="Primary navigation"
            className={`${isMenuOpen ? 'absolute inset-x-0 top-full border-b border-slate-200 bg-white px-5 py-5 shadow-lg sm:px-8' : 'hidden'} lg:static lg:block lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          >
            <ul className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-1">
              {navigation.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-100 focus-visible:outline-offset-2 ${
                        isActive
                          ? 'text-[#49316F]'
                          : 'text-slate-700 hover:text-[#49316F]'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
              <li className="mt-2 flex flex-wrap gap-3 border-t border-slate-200 pt-4 lg:ml-2 lg:mt-0 lg:border-0 lg:pt-0">
                {user ? (
                  <>
                    <Link
                      to={dashboardPath}
                      onClick={closeMenu}
                      className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#49316F] hover:bg-purple-50"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#49316F] hover:bg-purple-50"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="flex min-h-11 items-center justify-center rounded-lg bg-[#168C83] px-4 text-sm font-semibold text-white hover:bg-[#11766f]"
                    >
                      Join AbilityConnect
                    </Link>
                  </>
                )}
              </li>
            </ul>
          </nav>
          {actionError && (
            <p
              className="absolute left-5 right-5 top-full z-30 rounded-lg bg-red-50 p-3 text-sm text-red-900 shadow sm:left-auto sm:right-8 sm:max-w-md"
              role="alert"
            >
              {actionError}
            </p>
          )}
        </div>
      </header>

      <main id="main-content" tabIndex="-1">
        <Outlet />
      </main>

      <footer className="bg-[#2e2048] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <HeartHandshake aria-hidden="true" size={24} />
            <span className="font-semibold">AbilityConnect</span>
          </div>
          <p className="max-w-xl text-sm leading-6 text-purple-100">
            Empowering Abilities. Connecting Opportunities. Built to make
            learning, skills, and opportunity more accessible.
          </p>
          <p className="text-sm text-purple-100">
            © {new Date().getFullYear()} AbilityConnect
          </p>
        </div>
      </footer>
    </div>
  )
}

export default PublicLayout
