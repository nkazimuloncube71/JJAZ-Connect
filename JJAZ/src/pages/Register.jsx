import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  SUPABASE_CONFIGURATION_MESSAGE,
  supabase,
} from '../assets/context/services/supabase.js'

function Register() {
  const navigate = useNavigate()
  const location = useLocation()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (password !== confirmPassword) {
      setErrorMessage('The passwords do not match.')
      return
    }

    if (!supabase) {
      setErrorMessage(SUPABASE_CONFIGURATION_MESSAGE)
      return
    }

    setIsSubmitting(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (data.session) {
        navigate(
          location.state?.from?.pathname === '/opportunities'
            ? '/opportunities'
            : '/beneficiary/dashboard',
          { replace: true },
        )
        return
      }

      setSuccessMessage(
        'Your account has been created. Check your email to confirm your address, then log in.',
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected registration error occurred. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="bg-[#f5f6fa] px-5 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
          Your next step starts here
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl">
          Create your account
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Join as a beneficiary to save your profile and apply for opportunities.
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
            id="register-error"
            role="alert"
            className="mt-6 rounded-lg border border-red-300 bg-red-50 p-4 text-sm leading-6 text-red-900"
          >
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p
            role="status"
            className="mt-6 rounded-lg border border-teal-300 bg-teal-50 p-4 text-sm leading-6 text-teal-950"
          >
            {successMessage}
          </p>
        )}

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="register-name"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Full name
            </label>
            <input
              id="register-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'register-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="register-email"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Email address
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'register-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="register-password"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'register-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
            <p className="mt-2 text-sm text-slate-600">
              Use at least 8 characters.
            </p>
          </div>
          <div>
            <label
              htmlFor="register-confirm-password"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Confirm password
            </label>
            <input
              id="register-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'register-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!supabase || isSubmitting}
            className="flex min-h-12 w-full items-center justify-center rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#11766f] underline underline-offset-2 hover:text-[#49316F]"
          >
            Log in
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Register
