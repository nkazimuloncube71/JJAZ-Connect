import {
  SUPABASE_CONFIGURATION_MESSAGE,
  supabase,
} from '../../assets/context/services/supabase.js'

const PRODUCT_BUCKET = 'marketplace-products'
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MIME_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

function getSupabaseClient() {
  if (!supabase) {
    throw new Error(SUPABASE_CONFIGURATION_MESSAGE)
  }

  return supabase
}

function getErrorMessage(error) {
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

  return 'An unexpected marketplace error occurred.'
}

export async function listPublishedProducts() {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('products')
    .select(
      'id, name, description, category, price, currency, image_path, created_at',
    )
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (error) {
    throw error
  }

  return data
}

export async function submitProductEnquiry(enquiry) {
  const client = getSupabaseClient()
  const { error } = await client.from('enquiries').insert({
    product_id: enquiry.productId,
    contact_name: enquiry.contactName.trim(),
    email: enquiry.email.trim(),
    phone: enquiry.phone.trim() || null,
    message: enquiry.message.trim(),
  })

  if (error) {
    throw error
  }
}

export async function listAdminProducts() {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('products')
    .select(
      'id, name, description, category, price, currency, image_path, is_published, created_at',
    )
    .order('created_at', { ascending: false })

  if (error) {
    throw error
  }

  return data
}

export async function listProductEnquiries() {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('enquiries')
    .select(
      'id, product_id, contact_name, email, phone, message, status, created_at',
    )
    .order('created_at', { ascending: false })

  if (error) {
    throw error
  }

  return data
}

export function getProductImageUrl(imagePath) {
  if (!imagePath) {
    return null
  }

  return getSupabaseClient()
    .storage.from(PRODUCT_BUCKET)
    .getPublicUrl(imagePath).data.publicUrl
}

async function uploadProductImage(file) {
  const extension = MIME_EXTENSIONS[file.type]

  if (!extension) {
    throw new Error('Choose a JPG, PNG, or WebP image.')
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('Product images must be 5 MB or smaller.')
  }

  const client = getSupabaseClient()
  const imagePath = `${crypto.randomUUID()}.${extension}`
  const { error } = await client.storage
    .from(PRODUCT_BUCKET)
    .upload(imagePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    throw error
  }

  return imagePath
}

async function removeProductImage(imagePath) {
  const client = getSupabaseClient()
  const { error } = await client.storage
    .from(PRODUCT_BUCKET)
    .remove([imagePath])

  if (error) {
    throw error
  }
}

export async function saveProduct(product, userId, imageFile) {
  const client = getSupabaseClient()
  let uploadedImagePath = null

  try {
    if (imageFile) {
      uploadedImagePath = await uploadProductImage(imageFile)
    }

    const values = {
      name: product.name.trim(),
      description: product.description.trim(),
      category: product.category.trim(),
      price: Number(product.price),
      currency: product.currency,
      image_path: uploadedImagePath || product.image_path || null,
      is_published: product.is_published,
    }

    const result = product.id
      ? await client
          .from('products')
          .update(values)
          .eq('id', product.id)
          .select(
            'id, name, description, category, price, currency, image_path, is_published, created_at',
          )
          .single()
      : await client
          .from('products')
          .insert({ ...values, created_by: userId })
          .select(
            'id, name, description, category, price, currency, image_path, is_published, created_at',
          )
          .single()

    if (result.error) {
      throw result.error
    }

    let warning = ''
    if (uploadedImagePath && product.image_path) {
      try {
        await removeProductImage(product.image_path)
      } catch (error) {
        warning = `Product saved, but its previous image could not be removed: ${getErrorMessage(error)}`
      }
    }

    return { product: result.data, warning }
  } catch (error) {
    if (uploadedImagePath) {
      try {
        await removeProductImage(uploadedImagePath)
      } catch (cleanupError) {
        throw new Error(
          `${getErrorMessage(error)} The uploaded image could not be cleaned up: ${getErrorMessage(cleanupError)}`,
          { cause: cleanupError },
        )
      }
    }

    throw error
  }
}

export async function deleteProduct(product) {
  const client = getSupabaseClient()
  const { error } = await client.from('products').delete().eq('id', product.id)

  if (error) {
    throw error
  }

  if (product.image_path) {
    try {
      await removeProductImage(product.image_path)
    } catch (cleanupError) {
      return `Product removed, but its image could not be deleted: ${getErrorMessage(cleanupError)}`
    }
  }

  return ''
}

export async function updateProductEnquiryStatus(enquiryId, status) {
  const client = getSupabaseClient()
  const { error } = await client
    .from('enquiries')
    .update({ status })
    .eq('id', enquiryId)

  if (error) {
    throw error
  }
}
