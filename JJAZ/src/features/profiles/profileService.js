import {
  SUPABASE_CONFIGURATION_MESSAGE,
  supabase,
} from '../../assets/context/services/supabase.js'

export async function updateOwnProfile(userId, profile) {
  if (!supabase) {
    throw new Error(SUPABASE_CONFIGURATION_MESSAGE)
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: profile.full_name.trim(),
      phone: profile.phone.trim() || null,
      bio: profile.bio.trim() || null,
    })
    .eq('id', userId)
    .select('id, full_name, phone, bio, role')
    .single()

  if (error) {
    throw error
  }

  return data
}
