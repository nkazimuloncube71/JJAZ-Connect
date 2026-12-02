import { useEffect, useState } from 'react'
import { AuthContext } from './authContext.js'
import { supabase } from './services/supabase.js'
import { updateOwnProfile } from '../../features/profiles/profileService.js'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!supabase) {
      return undefined
    }

    let active = true
    let profileRequest = 0

    function fetchProfile(userId) {
      const requestId = ++profileRequest

      window.setTimeout(async () => {
        if (!active || requestId !== profileRequest) {
          return
        }

        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name, phone, bio, role')
            .eq('id', userId)
            .maybeSingle()

          if (!active || requestId !== profileRequest) {
            return
          }

          if (error) {
            setAuthError(`Unable to load your profile: ${error.message}`)
            setProfile(null)
            return
          }

          if (!data) {
            setAuthError(
              'Your account profile was not found. Contact the platform administrator.',
            )
            setProfile(null)
            return
          }

          setAuthError('')
          setProfile(data)
        } catch (error) {
          if (active && requestId === profileRequest) {
            setAuthError(
              error instanceof Error
                ? `Unable to load your profile: ${error.message}`
                : 'An unexpected error occurred while loading your profile.',
            )
            setProfile(null)
          }
        } finally {
          if (active && requestId === profileRequest) {
            setLoading(false)
          }
        }
      }, 0)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setProfile(null)
      setAuthError('')

      if (!nextSession) {
        profileRequest += 1
        setLoading(false)
        return
      }

      setLoading(true)
      fetchProfile(nextSession.user.id)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  async function updateProfile(changes) {
    if (!session) {
      throw new Error('You must be signed in to update your profile.')
    }

    const updatedProfile = await updateOwnProfile(session.user.id, changes)
    setProfile(updatedProfile)

    return updatedProfile
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        authError,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
