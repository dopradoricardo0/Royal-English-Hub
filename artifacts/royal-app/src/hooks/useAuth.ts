import { useState, useEffect } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export interface SupabaseProfile {
  id: string
  name: string | null
  email: string | null
  chosen_accent: string
  is_pro: boolean
  has_gospel_module: boolean
  current_week: number
  current_day: number
  xp: number
  streak: number
  last_activity_date: string | null
  created_at: string
}

export function useAuth() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<SupabaseProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user.id)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user.id)
      else { setProfile(null); setLoading(false) }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function loadProfile(userId: string) {
    if (!supabase) return
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()
      if (!error && data) setProfile(data)
    } catch (e) {
      console.error('Profile load error', e)
    } finally {
      setLoading(false)
    }
  }

  async function signUp(email: string, password: string, name: string) {
    if (!supabase) return { data: null, error: new Error('Supabase not configured') }
    setError(null)
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (data.user && !error) {
      await supabase.from('users').insert({
        id: data.user.id,
        email,
        name,
        chosen_accent: 'american',
        is_pro: false,
        has_gospel_module: false,
        current_week: 1,
        current_day: 1,
        xp: 0,
        streak: 0
      })
    }
    if (error) setError(error.message)
    return { data, error }
  }

  async function signIn(email: string, password: string) {
    if (!supabase) return { data: null, error: new Error('Supabase not configured') }
    setError(null)
    const result = await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setError(result.error.message)
    return result
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    setProfile(null)
    setUser(null)
  }

  async function updateProfile(updates: Partial<SupabaseProfile>) {
    if (!supabase || !user) return null
    const { data } = await supabase
      .from('users')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()
    if (data) setProfile(data)
    return data
  }

  async function addXP(amount: number) {
    if (!profile) return
    const newXP = (profile.xp || 0) + amount
    await updateProfile({ xp: newXP })
  }

  return {
    user,
    profile,
    loading,
    error,
    isConfigured: isSupabaseConfigured,
    signUp,
    signIn,
    signOut,
    updateProfile,
    addXP,
    isLoggedIn: !!user
  }
}
