import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ApplicationStatus from '../features/applications/ApplicationStatus.jsx'
import { useAuth } from '../assets/context/useAuth.js'
import {
  deleteProduct,
  getProductImageUrl,
  listAdminProducts,
  listProductEnquiries,
  saveProduct,
  updateProductEnquiryStatus,
} from '../features/marketplace/marketplaceService.js'

const emptyProduct = {
  name: '',
  description: '',
  category: '',
  price: '',
  currency: 'USD',
  image_path: '',
  is_published: false,
}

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

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function AdminMarketplace() {
  const { user } = useAuth()
  const [activeView, setActiveView] = useState('products')
  const [products, setProducts] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [form, setForm] = useState(emptyProduct)
  const [editingProductId, setEditingProductId] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [isSavingProduct, setIsSavingProduct] = useState(false)
  const [deleteCandidateId, setDeleteCandidateId] = useState(null)
  const [statusDrafts, setStatusDrafts] = useState({})
  const [savingEnquiryId, setSavingEnquiryId] = useState(null)
  const imageInputRef = useRef(null)

  useEffect(() => {
    let active = true

    async function loadAdminMarketplace() {
      setIsLoading(true)
      setLoadError('')

      try {
        const [productRows, enquiryRows] = await Promise.all([
          listAdminProducts(),
          listProductEnquiries(),
        ])

        if (active) {
          setProducts(productRows)
          setEnquiries(enquiryRows)
        }
      } catch (error) {
        if (active) {
          setLoadError(
            getErrorMessage(
              error,
              'Marketplace data could not be loaded. Please try again.',
            ),
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadAdminMarketplace()

    return () => {
      active = false
    }
  }, [reloadCount])

  function updateProductField(event) {
    const { name, value, checked, type } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setActionError('')
    setStatusMessage('')
  }

  function resetProductForm() {
    setForm(emptyProduct)
    setEditingProductId(null)
    setSelectedImage(null)

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  function startEditing(product) {
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: String(product.price),
      currency: product.currency,
      image_path: product.image_path || '',
      is_published: product.is_published,
    })
    setEditingProductId(product.id)
    setSelectedImage(null)
    setDeleteCandidateId(null)
    setActionError('')
    setStatusMessage('')

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  async function handleProductSubmit(event) {
    event.preventDefault()
    setActionError('')
    setStatusMessage('')
    setIsSavingProduct(true)

    try {
      const { product, warning } = await saveProduct(
        {
          ...form,
          id: editingProductId,
        },
        user.id,
        selectedImage,
      )

      setProducts((current) =>
        editingProductId
          ? current.map((item) => (item.id === product.id ? product : item))
          : [product, ...current],
      )
      setStatusMessage(
        warning ||
          (editingProductId
            ? 'Product details updated.'
            : 'Product added to the catalogue.'),
      )
      resetProductForm()
    } catch (error) {
      setActionError(
        getErrorMessage(error, 'Product could not be saved. Please try again.'),
      )
    } finally {
      setIsSavingProduct(false)
    }
  }

  async function handleProductDelete(product) {
    setActionError('')
    setStatusMessage('')

    try {
      const warning = await deleteProduct(product)
      setProducts((current) =>
        current.filter((item) => item.id !== product.id),
      )
      setEnquiries((current) =>
        current.map((enquiry) =>
          enquiry.product_id === product.id
            ? { ...enquiry, product_id: null }
            : enquiry,
        ),
      )
      setDeleteCandidateId(null)
      setStatusMessage(warning || 'Product removed from the catalogue.')

      if (editingProductId === product.id) {
        resetProductForm()
      }
    } catch (error) {
      setActionError(
        getErrorMessage(error, 'Product could not be removed. Please try again.'),
      )
    }
  }

  async function handleEnquiryStatusSubmit(event, enquiry) {
    event.preventDefault()
    setActionError('')
    setStatusMessage('')
    setSavingEnquiryId(enquiry.id)
    const nextStatus = statusDrafts[enquiry.id] || enquiry.status

    try {
      await updateProductEnquiryStatus(enquiry.id, nextStatus)
      setEnquiries((current) =>
        current.map((item) =>
          item.id === enquiry.id ? { ...item, status: nextStatus } : item,
        ),
      )
      setStatusMessage('Enquiry status updated.')
    } catch (error) {
      setActionError(
        getErrorMessage(
          error,
          'Enquiry status could not be updated. Please try again.',
        ),
      )
    } finally {
      setSavingEnquiryId(null)
    }
  }

  const productsById = new Map(
    products.map((product) => [product.id, product]),
  )

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
            Administrator tools
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl">
            Marketplace management
          </h1>
          <p className="mt-3 leading-7 text-slate-600">
            Maintain product listings and review purchase enquiries.
          </p>
        </div>
        <Link
          to="/marketplace"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#49316F] px-4 py-2 font-semibold text-[#49316F] hover:bg-purple-50"
        >
          View public marketplace
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap gap-3" aria-label="Marketplace views">
        <button
          type="button"
          aria-pressed={activeView === 'products'}
          onClick={() => setActiveView('products')}
          className={`min-h-11 rounded-lg px-4 py-2 font-semibold ${
            activeView === 'products'
              ? 'bg-[#49316F] text-white'
              : 'border border-slate-300 text-slate-800 hover:bg-slate-50'
          }`}
        >
          Products ({products.length})
        </button>
        <button
          type="button"
          aria-pressed={activeView === 'enquiries'}
          onClick={() => setActiveView('enquiries')}
          className={`min-h-11 rounded-lg px-4 py-2 font-semibold ${
            activeView === 'enquiries'
              ? 'bg-[#49316F] text-white'
              : 'border border-slate-300 text-slate-800 hover:bg-slate-50'
          }`}
        >
          Enquiries ({enquiries.length})
        </button>
      </div>

      {actionError && (
        <p
          className="mt-5 rounded-lg border border-red-300 bg-red-50 p-4 text-sm leading-6 text-red-900"
          role="alert"
        >
          {actionError}
        </p>
      )}
      {statusMessage && (
        <p
          className="mt-5 rounded-lg border border-teal-300 bg-teal-50 p-4 text-sm leading-6 text-teal-950"
          role="status"
        >
          {statusMessage}
        </p>
      )}

      {loadError ? (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-5 text-red-950">
          <p role="alert">{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadCount((count) => count + 1)}
            className="mt-4 min-h-11 rounded-lg bg-[#49316F] px-4 py-2 font-semibold text-white hover:bg-[#392456]"
          >
            Try again
          </button>
        </div>
      ) : isLoading ? (
        <p className="mt-6 text-slate-700" role="status" aria-live="polite">
          Loading marketplace data…
        </p>
      ) : activeView === 'products' ? (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]">
          <form
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            onSubmit={handleProductSubmit}
          >
            <h2 className="text-xl font-bold text-[#49316F]">
              {editingProductId ? 'Edit product' : 'Add a product'}
            </h2>
            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="product-name"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Product name
                </label>
                <input
                  id="product-name"
                  name="name"
                  type="text"
                  maxLength={120}
                  required
                  value={form.name}
                  onChange={updateProductField}
                  className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="product-category"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Category
                </label>
                <input
                  id="product-category"
                  name="category"
                  type="text"
                  maxLength={80}
                  value={form.category}
                  onChange={updateProductField}
                  className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="product-description"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Description
                </label>
                <textarea
                  id="product-description"
                  name="description"
                  rows={4}
                  maxLength={2000}
                  required
                  value={form.description}
                  onChange={updateProductField}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base leading-6 text-slate-900 focus:border-[#168C83] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-price"
                    className="mb-1 block text-sm font-semibold text-slate-800"
                  >
                    Price
                  </label>
                  <input
                    id="product-price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={updateProductField}
                    className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="product-currency"
                    className="mb-1 block text-sm font-semibold text-slate-800"
                  >
                    Currency
                  </label>
                  <select
                    id="product-currency"
                    name="currency"
                    value={form.currency}
                    onChange={updateProductField}
                    className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                  >
                    <option value="USD">USD</option>
                    <option value="ZWG">ZWG</option>
                  </select>
                </div>
              </div>
              <div>
                <label
                  htmlFor="product-image"
                  className="mb-1 block text-sm font-semibold text-slate-800"
                >
                  Product image
                </label>
                <input
                  ref={imageInputRef}
                  id="product-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-describedby="product-image-help"
                  onChange={(event) =>
                    setSelectedImage(event.target.files?.[0] || null)
                  }
                  className="block min-h-11 w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-700 file:mr-3 file:min-h-11 file:border-0 file:bg-purple-50 file:px-3 file:font-semibold file:text-[#49316F]"
                />
                <p id="product-image-help" className="mt-2 text-sm text-slate-600">
                  JPG, PNG, or WebP; maximum 5 MB.
                  {selectedImage ? ` Selected: ${selectedImage.name}` : ''}
                </p>
                {form.image_path && !selectedImage && (
                  <img
                    src={getProductImageUrl(form.image_path)}
                    alt={`Current product image for ${form.name}`}
                    className="mt-3 aspect-video max-h-40 rounded-lg object-cover"
                  />
                )}
              </div>
              <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-slate-800">
                <input
                  name="is_published"
                  type="checkbox"
                  checked={form.is_published}
                  onChange={updateProductField}
                  className="size-5 accent-[#49316F]"
                />
                Publish this product
              </label>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSavingProduct}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#49316F] px-4 py-2 font-semibold text-white hover:bg-[#392456] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingProduct
                  ? 'Saving…'
                  : editingProductId
                    ? 'Save changes'
                    : 'Add product'}
              </button>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <section aria-labelledby="product-inventory-heading">
            <h2
              id="product-inventory-heading"
              className="text-xl font-bold text-[#49316F]"
            >
              Product inventory
            </h2>
            {products.length === 0 ? (
              <p className="mt-4 rounded-xl border border-slate-200 bg-white p-5 leading-7 text-slate-600">
                No products yet. Add a product using the form.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {products.map((product) => (
                  <li
                    key={product.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      {product.image_path && (
                        <img
                          src={getProductImageUrl(product.image_path)}
                          alt={`Product image: ${product.name}`}
                          className="aspect-square w-full rounded-lg object-cover sm:size-24"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            {product.name}
                          </h3>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              product.is_published
                                ? 'bg-teal-100 text-teal-950'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {product.is_published ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">
                          {product.category || 'Uncategorised'} · {product.currency}{' '}
                          {Number(product.price).toFixed(2)}
                        </p>
                        <p className="mt-2 line-clamp-2 leading-6 text-slate-700">
                          {product.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => startEditing(product)}
                        className="min-h-10 rounded-lg border border-[#49316F] px-3 py-2 text-sm font-semibold text-[#49316F] hover:bg-purple-50"
                      >
                        Edit
                      </button>
                      {deleteCandidateId === product.id ? (
                        <div
                          className="flex flex-wrap items-center gap-2"
                          role="alertdialog"
                          aria-label={`Confirm removal of ${product.name}`}
                        >
                          <span className="text-sm text-slate-700">
                            Remove this product?
                          </span>
                          <button
                            type="button"
                            onClick={() => handleProductDelete(product)}
                            className="min-h-10 rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteCandidateId(null)}
                            className="min-h-10 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                          >
                            Keep product
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDeleteCandidateId(product.id)}
                          className="min-h-10 rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-800 hover:bg-red-50"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        <section
          aria-labelledby="enquiries-heading"
          className="mt-6"
        >
          <h2
            id="enquiries-heading"
            className="text-xl font-bold text-[#49316F]"
          >
            Purchase enquiries
          </h2>
          {enquiries.length === 0 ? (
            <p className="mt-4 rounded-xl border border-slate-200 bg-white p-5 leading-7 text-slate-600">
              No enquiries have been received.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {enquiries.map((enquiry) => {
                const product = productsById.get(enquiry.product_id)
                const currentStatus =
                  statusDrafts[enquiry.id] || enquiry.status

                return (
                  <li
                    key={enquiry.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-bold text-[#49316F]">
                            {enquiry.contact_name}
                          </h3>
                          <ApplicationStatus status={enquiry.status} />
                        </div>
                        <p className="mt-2 text-sm text-slate-600">
                          Product: {product?.name || 'Product removed'}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          Received {formatDate(enquiry.created_at)}
                        </p>
                        <p className="mt-3 whitespace-pre-line leading-7 text-slate-800">
                          {enquiry.message}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                          <a
                            href={`mailto:${enquiry.email}`}
                            className="font-semibold text-[#11766f] underline underline-offset-2"
                          >
                            {enquiry.email}
                          </a>
                          {enquiry.phone && (
                            <a
                              href={`tel:${enquiry.phone}`}
                              className="font-semibold text-[#11766f] underline underline-offset-2"
                            >
                              {enquiry.phone}
                            </a>
                          )}
                        </div>
                      </div>
                      <form
                        className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-end"
                        onSubmit={(event) =>
                          handleEnquiryStatusSubmit(event, enquiry)
                        }
                      >
                        <div>
                          <label
                            htmlFor={`enquiry-status-${enquiry.id}`}
                            className="mb-1 block text-sm font-semibold text-slate-800"
                          >
                            Update status
                          </label>
                          <select
                            id={`enquiry-status-${enquiry.id}`}
                            value={currentStatus}
                            onChange={(event) =>
                              setStatusDrafts((current) => ({
                                ...current,
                                [enquiry.id]: event.target.value,
                              }))
                            }
                            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-[#168C83] focus:outline-none"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                        <button
                          type="submit"
                          disabled={
                            savingEnquiryId === enquiry.id ||
                            currentStatus === enquiry.status
                          }
                          className="min-h-11 rounded-lg bg-[#49316F] px-4 py-2 font-semibold text-white hover:bg-[#392456] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {savingEnquiryId === enquiry.id
                            ? 'Saving…'
                            : 'Save status'}
                        </button>
                      </form>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </section>
  )
}

export default AdminMarketplace
