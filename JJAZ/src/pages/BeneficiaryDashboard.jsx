import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import ApplicationStatus from '../features/applications/ApplicationStatus.jsx'
import { useAuth } from '../assets/context/useAuth.js'
import {
  getOpportunitiesByIds,
  listBeneficiaryApplications,
} from '../features/opportunities/opportunityService.js'

function formatDate(value) {
  if (!value) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(new Date(value))
}

function BeneficiaryDashboard() {
  const { user, profile } = useAuth()
  const [applications, setApplications] = useState([])
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let active = true

    async function loadApplications() {
      if (!user) {
        return
      }

      setIsLoading(true)
      setErrorMessage('')

      try {
        const applicationRows = await listBeneficiaryApplications(user.id)
        const opportunities = await getOpportunitiesByIds(
          applicationRows.map((application) => application.opportunity_id),
        )
        const opportunitiesById = new Map(
          opportunities.map((opportunity) => [opportunity.id, opportunity]),
        )

        if (active) {
          setApplications(
            applicationRows.map((application) => ({
              ...application,
              opportunity:
                opportunitiesById.get(application.opportunity_id) || null,
            })),
          )
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Your applications could not be loaded. Please try again.',
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadApplications()

    return () => {
      active = false
    }
  }, [reloadCount, user])

  const firstName = profile?.full_name.trim().split(/\s+/)[0] || 'there'

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
            Beneficiary dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl">
            Welcome, {firstName}
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            Review your training applications and keep track of their progress.
          </p>
        </div>
        <Link
          to="/opportunities"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456]"
        >
          Browse opportunities
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
      <Link
        to="/profile-settings"
        className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#11766f] underline underline-offset-2 hover:text-[#49316F]"
      >
        Update your profile
      </Link>

      <section
        aria-labelledby="applications-heading"
        className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-purple-50 text-[#49316F]">
            <ClipboardList aria-hidden="true" size={22} />
          </span>
          <div>
            <h2
              id="applications-heading"
              className="text-xl font-bold text-[#49316F]"
            >
              Your applications
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {applications.length}{' '}
              {applications.length === 1 ? 'application' : 'applications'}
            </p>
          </div>
        </div>

        {errorMessage ? (
          <div
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-950"
            role="alert"
          >
            <p>{errorMessage}</p>
            <button
              type="button"
              onClick={() => setReloadCount((count) => count + 1)}
              className="mt-3 min-h-11 rounded-lg bg-[#49316F] px-4 py-2 font-semibold text-white hover:bg-[#392456]"
            >
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <p className="mt-6 text-slate-700" role="status" aria-live="polite">
            Loading your applications…
          </p>
        ) : applications.length === 0 ? (
          <div className="mt-6 rounded-xl bg-[#f5f6fa] p-6">
            <p className="font-semibold text-slate-800">
              You have not applied to any opportunities yet.
            </p>
            <p className="mt-2 leading-7 text-slate-600">
              Browse current programmes and apply to start tracking your
              progress here.
            </p>
            <Link
              to="/opportunities"
              className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-[#11766f] hover:text-[#49316F]"
            >
              Explore opportunities
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-slate-200">
            {applications.map((application) => (
              <li
                key={application.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {application.opportunity?.title ||
                      'Opportunity no longer available'}
                  </h3>
                  <p className="mt-2 inline-flex items-center gap-2 text-sm text-slate-600">
                    <CalendarDays
                      aria-hidden="true"
                      className="text-[#168C83]"
                      size={16}
                    />
                    Applied {formatDate(application.created_at)}
                  </p>
                </div>
                <ApplicationStatus status={application.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  )
}

export default BeneficiaryDashboard
