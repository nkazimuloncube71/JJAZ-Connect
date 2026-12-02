import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Search,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import ApplicationStatus from '../features/applications/ApplicationStatus.jsx'
import { useAuth } from '../assets/context/useAuth.js'
import {
  listApplicationsForOpportunities,
  listPublishedOpportunities,
  submitApplication,
} from '../features/opportunities/opportunityService.js'

function formatDate(value) {
  if (!value) {
    return null
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(new Date(`${value}T12:00:00`))
}

function isDeadlineClosed(deadline) {
  return deadline && deadline < new Date().toISOString().slice(0, 10)
}

function Opportunities() {
  const { user, profile, loading: authLoading, authError } = useAuth()
  const [opportunities, setOpportunities] = useState([])
  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [deliveryFilter, setDeliveryFilter] = useState('')
  const [activeOpportunityId, setActiveOpportunityId] = useState(null)
  const [coverNote, setCoverNote] = useState('')
  const [applicationError, setApplicationError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [applicationLoadError, setApplicationLoadError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let active = true

    async function loadOpportunities() {
      setIsLoading(true)
      setLoadError('')
      setApplicationLoadError('')

      try {
        const publishedOpportunities = await listPublishedOpportunities()

        if (!active) {
          return
        }

        setOpportunities(publishedOpportunities)

        if (user && profile?.role === 'beneficiary') {
          try {
            const existingApplications = await listApplicationsForOpportunities(
              user.id,
              publishedOpportunities.map((opportunity) => opportunity.id),
            )

            if (active) {
              setApplications(existingApplications)
            }
          } catch (error) {
            if (active) {
              setApplicationLoadError(
                error instanceof Error
                  ? error.message
                  : 'Your application history could not be loaded.',
              )
            }
          }
        } else {
          setApplications([])
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Opportunities could not be loaded. Please try again.',
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadOpportunities()

    return () => {
      active = false
    }
  }, [profile?.role, reloadCount, user])

  const categories = useMemo(
    () =>
      [...new Set(opportunities.map((opportunity) => opportunity.category))]
        .filter(Boolean)
        .sort((left, right) => left.localeCompare(right)),
    [opportunities],
  )

  const visibleOpportunities = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase()

    return opportunities.filter((opportunity) => {
      const matchesSearch = [
        opportunity.title,
        opportunity.summary,
        opportunity.description,
        opportunity.category,
        opportunity.location,
      ]
        .join(' ')
        .toLocaleLowerCase()
        .includes(searchTerm)
      const matchesCategory =
        !categoryFilter || opportunity.category === categoryFilter
      const matchesDelivery =
        !deliveryFilter || opportunity.delivery_mode === deliveryFilter

      return matchesSearch && matchesCategory && matchesDelivery
    })
  }, [categoryFilter, deliveryFilter, opportunities, search])

  async function handleApplicationSubmit(event, opportunity) {
    event.preventDefault()
    setApplicationError('')

    if (!user || profile?.role !== 'beneficiary') {
      setApplicationError('Sign in with a beneficiary account to apply.')
      return
    }

    if (isDeadlineClosed(opportunity.application_deadline)) {
      setApplicationError('The application deadline for this opportunity has passed.')
      return
    }

    setIsSubmitting(true)

    try {
      const application = await submitApplication({
        beneficiaryId: user.id,
        opportunityId: opportunity.id,
        coverNote: coverNote.trim(),
      })

      setApplications((current) => [...current, application])
      setActiveOpportunityId(null)
      setCoverNote('')
    } catch (error) {
      setApplicationError(
        error?.code === '23505'
          ? 'You have already applied for this opportunity.'
          : error instanceof Error
            ? error.message
            : 'Your application could not be submitted. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function toggleApplicationForm(opportunityId) {
    setApplicationError('')
    setCoverNote('')
    setActiveOpportunityId((current) =>
      current === opportunityId ? null : opportunityId,
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
          Learn, grow, and take your next step
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl">
          Opportunities
        </h1>
        <p className="mt-4 text-lg leading-7 text-slate-600">
          Browse current programmes and training. Beneficiaries can apply
          directly and follow application updates from their dashboard.
        </p>
      </div>

      <div className="mt-8 grid gap-4 rounded-2xl bg-[#f5f6fa] p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(16rem,1fr)_14rem_14rem]">
        <div className="relative">
          <label htmlFor="opportunity-search" className="sr-only">
            Search opportunities
          </label>
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            size={19}
          />
          <input
            id="opportunity-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search opportunities"
            className="min-h-12 w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#168C83] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="opportunity-category"
            className="mb-1 block text-sm font-semibold text-slate-800"
          >
            Category
          </label>
          <select
            id="opportunity-category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="opportunity-delivery"
            className="mb-1 block text-sm font-semibold text-slate-800"
          >
            Delivery
          </label>
          <select
            id="opportunity-delivery"
            value={deliveryFilter}
            onChange={(event) => setDeliveryFilter(event.target.value)}
            className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
          >
            <option value="">All delivery types</option>
            <option value="in-person">In person</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>
      </div>

      {user && authError && (
        <p
          className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
          role="alert"
        >
          Your account could not be verified: {authError}
        </p>
      )}

      {applicationLoadError && (
        <p
          className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
          role="alert"
        >
          Applications are visible, but your application history could not be
          loaded: {applicationLoadError}
        </p>
      )}

      {loadError ? (
        <div
          className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-red-950"
          role="alert"
        >
          <p>{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadCount((count) => count + 1)}
            className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#49316F] px-4 py-2 font-semibold text-white hover:bg-[#392456]"
          >
            Try again
          </button>
        </div>
      ) : isLoading ? (
        <p className="mt-8 text-slate-700" role="status" aria-live="polite">
          Loading opportunities…
        </p>
      ) : visibleOpportunities.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-xl font-bold text-[#49316F]">
            {opportunities.length === 0
              ? 'No opportunities are published yet'
              : 'No matching opportunities'}
          </h2>
          <p className="mt-2 leading-7 text-slate-600">
            {opportunities.length === 0
              ? 'Please check back soon for new programmes and training.'
              : 'Try changing your search or filters.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5">
          {visibleOpportunities.map((opportunity) => {
            const existingApplication = applications.find(
              (application) =>
                application.opportunity_id === opportunity.id,
            )
            const deadline = formatDate(opportunity.application_deadline)
            const startDate = formatDate(opportunity.start_date)
            const deadlineClosed = isDeadlineClosed(
              opportunity.application_deadline,
            )
            const isFormOpen = activeOpportunityId === opportunity.id

            return (
              <article
                key={opportunity.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      {opportunity.category && (
                        <span className="rounded-full bg-purple-50 px-3 py-1 text-sm font-semibold text-[#49316F]">
                          {opportunity.category}
                        </span>
                      )}
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-[#115e59]">
                        {opportunity.delivery_mode}
                      </span>
                    </div>
                    <h2 className="mt-4 text-2xl font-bold text-[#49316F]">
                      {opportunity.title}
                    </h2>
                    {opportunity.summary && (
                      <p className="mt-3 leading-7 text-slate-700">
                        {opportunity.summary}
                      </p>
                    )}
                    {opportunity.description && (
                      <details className="mt-3">
                        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#11766f] underline underline-offset-2">
                          Read programme details
                        </summary>
                        <p className="whitespace-pre-line py-2 leading-7 text-slate-700">
                          {opportunity.description}
                        </p>
                      </details>
                    )}
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-700">
                      {opportunity.location && (
                        <span className="inline-flex items-center gap-2">
                          <MapPin
                            aria-hidden="true"
                            className="text-[#168C83]"
                            size={17}
                          />
                          {opportunity.location}
                        </span>
                      )}
                      {deadline && (
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays
                            aria-hidden="true"
                            className="text-[#168C83]"
                            size={17}
                          />
                          Apply by {deadline}
                        </span>
                      )}
                      {startDate && (
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays
                            aria-hidden="true"
                            className="text-[#168C83]"
                            size={17}
                          />
                          Starts {startDate}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 lg:min-w-48">
                    {existingApplication ? (
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-slate-700">
                          Your application
                        </p>
                        <ApplicationStatus status={existingApplication.status} />
                      </div>
                    ) : deadlineClosed ? (
                      <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">
                        Applications closed
                      </p>
                    ) : user && profile?.role === 'beneficiary' ? (
                      <button
                        type="button"
                        aria-expanded={isFormOpen}
                        aria-controls={`application-form-${opportunity.id}`}
                        onClick={() =>
                          toggleApplicationForm(opportunity.id)
                        }
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456] lg:w-auto"
                      >
                        {isFormOpen ? 'Cancel application' : 'Apply now'}
                        {!isFormOpen && (
                          <ArrowRight aria-hidden="true" size={17} />
                        )}
                      </button>
                    ) : user && authLoading ? (
                      <p className="text-sm text-slate-600" role="status">
                        Checking your account…
                      </p>
                    ) : user && authError ? (
                      <p className="max-w-52 text-sm leading-6 text-slate-600">
                        Your account must be verified before you can apply.
                      </p>
                    ) : user ? (
                      <p className="max-w-52 text-sm leading-6 text-slate-600">
                        Applications are available to beneficiary accounts.
                      </p>
                    ) : (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <Link
                          to="/login"
                          state={{ from: { pathname: '/opportunities' } }}
                          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456]"
                        >
                          Log in to apply
                          <ArrowRight aria-hidden="true" size={17} />
                        </Link>
                        <Link
                          to="/register"
                          state={{ from: { pathname: '/opportunities' } }}
                          className="font-semibold text-[#11766f] underline underline-offset-2 hover:text-[#49316F]"
                        >
                          Create an account
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {isFormOpen && (
                  <form
                    id={`application-form-${opportunity.id}`}
                    className="mt-6 border-t border-slate-200 pt-5"
                    onSubmit={(event) =>
                      handleApplicationSubmit(event, opportunity)
                    }
                  >
                    <label
                      htmlFor={`application-note-${opportunity.id}`}
                      className="mb-2 block font-semibold text-slate-800"
                    >
                      Short note to the programme team (optional)
                    </label>
                    <textarea
                      id={`application-note-${opportunity.id}`}
                      value={coverNote}
                      onChange={(event) => setCoverNote(event.target.value)}
                      maxLength={1500}
                      rows={4}
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base leading-6 text-slate-900 focus:border-[#168C83] focus:outline-none"
                    />
                    <p className="mt-2 text-sm text-slate-600">
                      {coverNote.length}/1500 characters
                    </p>
                    {applicationError && (
                      <p
                        className="mt-3 rounded-lg bg-red-50 p-3 text-sm leading-6 text-red-900"
                        role="alert"
                      >
                        {applicationError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="mt-4 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#168C83] px-5 py-3 font-semibold text-white hover:bg-[#11766f] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? 'Submitting…' : 'Submit application'}
                    </button>
                  </form>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default Opportunities
