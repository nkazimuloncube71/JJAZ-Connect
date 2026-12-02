import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  SUPABASE_CONFIGURATION_MESSAGE,
  supabase,
} from '../assets/context/services/supabase.js'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')

    if (!supabase) {
      setErrorMessage(SUPABASE_CONFIGURATION_MESSAGE)
      return
    }

    setIsSubmitting(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (!data.user) {
        setErrorMessage('Sign-in did not return a user. Please try again.')
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

      if (profileError) {
        setErrorMessage(
          `You are signed in, but your profile could not be loaded: ${profileError.message}`,
        )
        return
      }

      const dashboardPath =
        profile.role === 'admin' ? '/admin/dashboard' : '/beneficiary/dashboard'
      const requestedPath = location.state?.from?.pathname
      const safeReturnPaths = [
        '/',
        '/about-us',
        '/opportunities',
        '/skills-training',
        '/marketplace',
        '/success-stories',
        '/contact-us',
        '/profile-settings',
      ]

      navigate(
        safeReturnPaths.includes(requestedPath) || requestedPath === dashboardPath
          ? requestedPath
          : dashboardPath,
        { replace: true },
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected sign-in error occurred. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="bg-[#f5f6fa] px-5 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
          Welcome back
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl">
          Log in to AbilityConnect
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Continue to your learning, applications, and profile.
        </p>

        {!supabase && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
          >
            {SUPABASE_CONFIGURATION_MESSAGE}
          </p>
        )}

        {errorMessage && (
          <p
            id="login-error"
            role="alert"
            className="mt-6 rounded-lg border border-red-300 bg-red-50 p-4 text-sm leading-6 text-red-900"
          >
            {errorMessage}
          </p>
        )}

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'login-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="login-password"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'login-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!supabase || isSubmitting}
            className="flex min-h-12 w-full items-center justify-center rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in…' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to AbilityConnect?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#11766f] underline underline-offset-2 hover:text-[#49316F]"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Login
