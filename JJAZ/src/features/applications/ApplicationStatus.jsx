const statusStyles = {
  pending: 'bg-amber-100 text-amber-950',
  approved: 'bg-emerald-100 text-emerald-950',
  rejected: 'bg-red-100 text-red-950',
}

function ApplicationStatus({ status }) {
  const label = status
    ? `${status.charAt(0).toUpperCase()}${status.slice(1)}`
    : 'Unknown'

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${
        statusStyles[status] || 'bg-slate-100 text-slate-900'
      }`}
      aria-label={`Application status: ${label}`}
    >
      {label}
    </span>
  )
}

export default ApplicationStatus
