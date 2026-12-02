import { useEffect, useMemo, useState } from 'react'
import { Search, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../assets/context/useAuth.js'
import {
  getProductImageUrl,
  listPublishedProducts,
  submitProductEnquiry,
} from '../features/marketplace/marketplaceService.js'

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

function formatPrice(price, currency) {
  const formattedAmount = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price))

  return `${currency} ${formattedAmount}`
}

function Marketplace() {
  const { profile } = useAuth()
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loadError, setLoadError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [reloadCount, setReloadCount] = useState(0)
  const [activeProductId, setActiveProductId] = useState(null)
  const [submittedProductId, setSubmittedProductId] = useState(null)
  const [enquiry, setEnquiry] = useState({
    contactName: '',
    email: '',
    phone: '',
    message: '',
  })
  const [enquiryError, setEnquiryError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadProducts() {
      setIsLoading(true)
      setLoadError('')

      try {
        const publishedProducts = await listPublishedProducts()

        if (active) {
          setProducts(publishedProducts)
        }
      } catch (error) {
        if (active) {
          setLoadError(
            getErrorMessage(
              error,
              'Products could not be loaded. Please try again.',
            ),
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      active = false
    }
  }, [reloadCount])

  const visibleProducts = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase()

    return products.filter((product) =>
      `${product.name} ${product.description} ${product.category}`
        .toLocaleLowerCase()
        .includes(searchTerm),
    )
  }, [products, search])

  function updateEnquiry(event) {
    const { name, value } = event.target
    setEnquiry((current) => ({ ...current, [name]: value }))
    setEnquiryError('')
  }

  function openEnquiry(productId) {
    setActiveProductId((current) =>
      current === productId ? null : productId,
    )
    setEnquiry({ contactName: '', email: '', phone: '', message: '' })
    setEnquiryError('')
    setSubmittedProductId(null)
  }

  async function handleEnquirySubmit(event, productId) {
    event.preventDefault()
    setEnquiryError('')
    setIsSubmitting(true)

    try {
      await submitProductEnquiry({
        productId,
        ...enquiry,
      })
      setSubmittedProductId(productId)
      setActiveProductId(null)
      setEnquiry({ contactName: '', email: '', phone: '', message: '' })
    } catch (error) {
      setEnquiryError(
        getErrorMessage(
          error,
          'Your enquiry could not be sent. Please try again.',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
            Made with skill and care
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl">
            Marketplace
          </h1>
          <p className="mt-4 text-lg leading-7 text-slate-600">
            Discover products and crafts made by talented creators. Send an
            enquiry to learn more; purchases are arranged directly with the
            seller.
          </p>
        </div>
        {profile?.role === 'admin' && (
          <Link
            to="/admin/marketplace"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-[#49316F] px-4 py-2 font-semibold text-[#49316F] hover:bg-purple-50"
          >
            Manage marketplace
          </Link>
        )}
      </div>

      <div className="relative mt-8 max-w-xl">
        <label htmlFor="marketplace-search" className="sr-only">
          Search products
        </label>
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          size={19}
        />
        <input
          id="marketplace-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products"
          className="min-h-12 w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#168C83] focus:outline-none"
        />
      </div>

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
          Loading products…
        </p>
      ) : visibleProducts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-[#f5f6fa] p-8 text-center">
          <h2 className="text-xl font-bold text-[#49316F]">
            {products.length === 0
              ? 'No products are listed yet'
              : 'No matching products'}
          </h2>
          <p className="mt-2 leading-7 text-slate-600">
            {products.length === 0
              ? 'Please check back soon for products from our community.'
              : 'Try a different product name or category.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => {
            const imageUrl = getProductImageUrl(product.image_path)
            const isFormOpen = activeProductId === product.id
            const enquirySent = submittedProductId === product.id

            return (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`Product photo: ${product.name}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full bg-slate-100 object-cover"
                  />
                ) : (
                  <div
                    className="grid aspect-[4/3] w-full place-items-center bg-purple-50 text-[#49316F]"
                    aria-hidden="true"
                  >
                    <ShoppingBag size={44} strokeWidth={1.5} />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {product.category && (
                    <p className="text-sm font-semibold text-[#11766f]">
                      {product.category}
                    </p>
                  )}
                  <h2 className="mt-2 text-xl font-bold text-[#49316F]">
                    {product.name}
                  </h2>
                  <p className="mt-3 flex-1 whitespace-pre-line leading-7 text-slate-600">
                    {product.description}
                  </p>
                  <p className="mt-5 text-lg font-bold text-slate-900">
                    {formatPrice(product.price, product.currency)}
                  </p>

                  {enquirySent ? (
                    <p
                      className="mt-4 rounded-lg border border-teal-300 bg-teal-50 p-3 text-sm leading-6 text-teal-950"
                      role="status"
                    >
                      Your enquiry has been sent. The marketplace team will
                      follow up with you.
                    </p>
                  ) : (
                    <button
                      type="button"
                      aria-expanded={isFormOpen}
                      aria-controls={`product-enquiry-${product.id}`}
                      onClick={() => openEnquiry(product.id)}
                      className="mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456]"
                    >
                      {isFormOpen ? 'Close enquiry form' : 'Send an enquiry'}
                    </button>
                  )}

                  {isFormOpen && (
                    <form
                      id={`product-enquiry-${product.id}`}
                      className="mt-5 space-y-4 border-t border-slate-200 pt-5"
                      onSubmit={(event) =>
                        handleEnquirySubmit(event, product.id)
                      }
                    >
                      <p className="text-sm leading-6 text-slate-600">
                        Your contact details will be shared with the
                        marketplace administrators so they can respond.
                      </p>
                      <div>
                        <label
                          htmlFor={`enquiry-name-${product.id}`}
                          className="mb-1 block text-sm font-semibold text-slate-800"
                        >
                          Your name
                        </label>
                        <input
                          id={`enquiry-name-${product.id}`}
                          name="contactName"
                          type="text"
                          autoComplete="name"
                          maxLength={120}
                          required
                          value={enquiry.contactName}
                          onChange={updateEnquiry}
                          className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`enquiry-email-${product.id}`}
                          className="mb-1 block text-sm font-semibold text-slate-800"
                        >
                          Email address
                        </label>
                        <input
                          id={`enquiry-email-${product.id}`}
                          name="email"
                          type="email"
                          autoComplete="email"
                          maxLength={320}
                          required
                          value={enquiry.email}
                          onChange={updateEnquiry}
                          className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`enquiry-phone-${product.id}`}
                          className="mb-1 block text-sm font-semibold text-slate-800"
                        >
                          Phone number{' '}
                          <span className="font-normal">(optional)</span>
                        </label>
                        <input
                          id={`enquiry-phone-${product.id}`}
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          maxLength={40}
                          value={enquiry.phone}
                          onChange={updateEnquiry}
                          className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`enquiry-message-${product.id}`}
                          className="mb-1 block text-sm font-semibold text-slate-800"
                        >
                          Message
                        </label>
                        <textarea
                          id={`enquiry-message-${product.id}`}
                          name="message"
                          rows={4}
                          maxLength={2000}
                          required
                          value={enquiry.message}
                          onChange={updateEnquiry}
                          aria-describedby={`enquiry-message-count-${product.id}`}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base leading-6 text-slate-900 focus:border-[#168C83] focus:outline-none"
                        />
                        <p
                          id={`enquiry-message-count-${product.id}`}
                          className="mt-1 text-sm text-slate-600"
                        >
                          {enquiry.message.length}/2000 characters
                        </p>
                      </div>
                      {enquiryError && (
                        <p
                          className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm leading-6 text-red-900"
                          role="alert"
                        >
                          {enquiryError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#168C83] px-4 py-2 font-semibold text-white hover:bg-[#11766f] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSubmitting ? 'Sending enquiry…' : 'Send enquiry'}
                      </button>
                    </form>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default Marketplace
