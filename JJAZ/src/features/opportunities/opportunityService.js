import { supabase } from '../../assets/context/services/supabase.js'

function getSupabaseClient() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Copy .env.example to .env.local and set your project URL and anon key.',
    )
  }

  return supabase
}

export async function listPublishedOpportunities() {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('opportunities')
    .select(
      'id, title, summary, description, category, location, delivery_mode, application_deadline, start_date',
    )
    .eq('is_published', true)
    .order('application_deadline', { ascending: true, nullsFirst: false })

  if (error) {
    throw error
  }

  return data
}

export async function listApplicationsForOpportunities(userId, opportunityIds) {
  if (opportunityIds.length === 0) {
    return []
  }

  const client = getSupabaseClient()
  const { data, error } = await client
    .from('applications')
    .select('id, opportunity_id, status')
    .eq('beneficiary_id', userId)
    .in('opportunity_id', opportunityIds)

  if (error) {
    throw error
  }

  return data
}

export async function submitApplication({
  beneficiaryId,
  opportunityId,
  coverNote,
}) {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('applications')
    .insert({
      beneficiary_id: beneficiaryId,
      opportunity_id: opportunityId,
      cover_note: coverNote,
    })
    .select('id, opportunity_id, status, created_at')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function listBeneficiaryApplications(beneficiaryId) {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('applications')
    .select('id, opportunity_id, status, created_at')
    .eq('beneficiary_id', beneficiaryId)
    .order('created_at', { ascending: false })

  if (error) {
    throw error
  }

  return data
}

export async function getOpportunitiesByIds(opportunityIds) {
  if (opportunityIds.length === 0) {
    return []
  }

  const client = getSupabaseClient()
  const { data, error } = await client
    .from('opportunities')
    .select('id, title, start_date')
    .in('id', opportunityIds)

  if (error) {
    throw error
  }

  return data
}
