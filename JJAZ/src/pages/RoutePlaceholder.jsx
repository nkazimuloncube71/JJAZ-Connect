function RoutePlaceholder({ title, description = 'This section is coming soon.' }) {
  return (
    <section
      aria-labelledby="page-title"
      className="mx-auto min-h-[50vh] max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
    >
      <h1
        id="page-title"
        className="text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl"
      >
        {title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-600">
        {description}
      </p>
    </section>
  )
}

export default RoutePlaceholder
