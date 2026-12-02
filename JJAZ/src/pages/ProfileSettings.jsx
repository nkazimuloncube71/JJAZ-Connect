import { useState } from 'react'
import { useAuth } from '../assets/context/useAuth.js'
import {
  SUPABASE_CONFIGURATION_MESSAGE,
  supabase,
} from '../assets/context/services/supabase.js'

function getErrorMessage(error, fallback) {
  if (error instanceof Error) {
    return error.message
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message
  }

  return fallback
}

function ProfileSettings() {
  const { profile, user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    fullName: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    bio: profile?.bio ?? '',
  })
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [isSavingPassword, setIsSavingPassword] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setProfileError('')
    setProfileSuccess('')
  }

  async function handleProfileSubmit(event) {
    event.preventDefault()
    setProfileError('')
    setProfileSuccess('')
    setIsSavingProfile(true)

    try {
      await updateProfile({
        full_name: form.fullName,
        phone: form.phone,
        bio: form.bio,
      })
      setProfileSuccess('Your profile has been updated.')
    } catch (error) {
      setProfileError(
        getErrorMessage(error, 'Your profile could not be updated. Try again.'),
      )
    } finally {
      setIsSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (password !== confirmPassword) {
      setPasswordError('The passwords do not match.')
      return
    }

    if (!supabase) {
      setPasswordError(SUPABASE_CONFIGURATION_MESSAGE)
      return
    }

    setIsSavingPassword(true)

    try {
      const { error } = await supabase.auth.updateUser({ password })

      if (error) {
        setPasswordError(error.message)
        return
      }

      setPassword('')
      setConfirmPassword('')
      setPasswordSuccess('Your password has been changed.')
    } catch (error) {
      setPasswordError(
        getErrorMessage(error, 'Your password could not be changed. Try again.'),
      )
    } finally {
      setIsSavingPassword(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <div>
        <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
          Your account
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl">
          Profile settings
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Keep your contact details and introduction up to date.
        </p>
      </div>

      <form
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        onSubmit={handleProfileSubmit}
      >
        <h2 className="text-xl font-bold text-[#49316F]">
          Personal information
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-full-name"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Full name
            </label>
            <input
              id="profile-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              value={form.fullName}
              onChange={updateField}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="profile-email"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              autoComplete="email"
              value={user?.email ?? ''}
              readOnly
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-700"
            />
            <p className="mt-2 text-sm text-slate-600">
              Email address is managed by your sign-in account.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="profile-phone"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Phone number <span className="font-normal">(optional)</span>
            </label>
            <input
              id="profile-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={40}
              value={form.phone}
              onChange={updateField}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="profile-bio"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              About you <span className="font-normal">(optional)</span>
            </label>
            <textarea
              id="profile-bio"
              name="bio"
              rows={5}
              maxLength={1000}
              value={form.bio}
              onChange={updateField}
              aria-describedby="bio-count"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base leading-6 text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
            <p id="bio-count" className="mt-2 text-sm text-slate-600">
              {form.bio.length}/1000 characters
            </p>
          </div>
        </div>

        {profileError && (
          <p
            id="profile-error"
            className="mt-5 rounded-lg border border-red-300 bg-red-50 p-4 text-sm leading-6 text-red-900"
            role="alert"
          >
            {profileError}
          </p>
        )}
        {profileSuccess && (
          <p
            className="mt-5 rounded-lg border border-teal-300 bg-teal-50 p-4 text-sm leading-6 text-teal-950"
            role="status"
          >
            {profileSuccess}
          </p>
        )}
        <button
          type="submit"
          disabled={isSavingProfile || !profile}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSavingProfile ? 'Saving profile…' : 'Save profile'}
        </button>
      </form>

      <form
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        onSubmit={handlePasswordSubmit}
      >
        <h2 className="text-xl font-bold text-[#49316F]">Change password</h2>
        <p className="mt-2 leading-7 text-slate-600">
          Choose a new password with at least 8 characters.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="new-password"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setPasswordError('')
                setPasswordSuccess('')
              }}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? 'password-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="confirm-new-password"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Confirm new password
            </label>
            <input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                setPasswordError('')
                setPasswordSuccess('')
              }}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? 'password-error' : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
            />
          </div>
        </div>
        {passwordError && (
          <p
            id="password-error"
            className="mt-5 rounded-lg border border-red-300 bg-red-50 p-4 text-sm leading-6 text-red-900"
            role="alert"
          >
            {passwordError}
          </p>
        )}
        {passwordSuccess && (
          <p
            className="mt-5 rounded-lg border border-teal-300 bg-teal-50 p-4 text-sm leading-6 text-teal-950"
            role="status"
          >
            {passwordSuccess}
          </p>
        )}
        <button
          type="submit"
          disabled={!supabase || isSavingPassword}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#168C83] px-5 py-3 font-semibold text-white hover:bg-[#11766f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSavingPassword ? 'Updating password…' : 'Update password'}
        </button>
      </form>
    </section>
  )
}

export default ProfileSettings
