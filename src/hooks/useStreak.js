import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { calcStreak } from '@/utils/helpers'

export function useStreak() {
  const { user } = useAuth()
  const [streak,  setStreak]  = useState({ current_streak:0, longest_streak:0, last_active_date:null, active_dates:[] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    supabase
      .from('streak')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setStreak(data)
        setLoading(false)
      })
  }, [user])

  const updateStreak = useCallback(async (date) => {
    if (!user) return
    const updated = calcStreak(streak, date)

    // Optimistic
    setStreak(s => ({ ...s, ...updated }))

    await supabase.from('streak').upsert(
      { ...updated, user_id: user.id },
      { onConflict: 'user_id' }
    )
  }, [user, streak])

  return { streak, loading, updateStreak }
}
