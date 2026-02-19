import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'

/**
 * Generic CRUD hook backed by a Supabase table.
 * Performs optimistic updates — UI updates immediately, DB syncs in background.
 *
 * @param {string} table   — Supabase table name
 * @param {object} options — { orderBy, ascending, filter }
 */
export function useTable(table, { orderBy = 'created_at', ascending = false } = {}) {
  const { user } = useAuth()
  const [data,    setData]    = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  // ── Fetch all rows for this user ─────────────────────────────────────────
  const fetch = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data: rows, error: err } = await supabase
      .from(table)
      .select('*')
      .eq('user_id', user.id)
      .order(orderBy, { ascending })

    if (err) { setError(err.message); setLoading(false); return }
    setData(rows || [])
    setLoading(false)
  }, [user, table, orderBy, ascending])

  useEffect(() => { fetch() }, [fetch])

  // ── Add ──────────────────────────────────────────────────────────────────
  const add = useCallback(async (item) => {
    if (!user) return null
    // Strip client-only fields
    const { id: _id, user_id: _uid, ...rest } = item
    const payload = { ...rest, user_id: user.id }

    // Optimistic: temp placeholder
    const tempId  = 'temp_' + Math.random()
    const tempRow = { ...payload, id: tempId, created_at: new Date().toISOString() }
    setData(d => [tempRow, ...d])

    const { data: rows, error: err } = await supabase
      .from(table).insert(payload).select()

    if (err) {
      setData(d => d.filter(x => x.id !== tempId))
      setError(err.message)
      return null
    }
    const newRow = rows[0]
    setData(d => d.map(x => x.id === tempId ? newRow : x))
    return newRow
  }, [user, table])

  // ── Update ───────────────────────────────────────────────────────────────
  const update = useCallback(async (id, changes) => {
    // Optimistic
    setData(d => d.map(x => x.id === id ? { ...x, ...changes } : x))

    const { error: err } = await supabase
      .from(table).update(changes).eq('id', id).eq('user_id', user.id)

    if (err) {
      setError(err.message)
      await fetch() // revert by re-fetching
    }
  }, [user, table, fetch])

  // ── Remove ───────────────────────────────────────────────────────────────
  const remove = useCallback(async (id) => {
    const backup = data.find(x => x.id === id)
    setData(d => d.filter(x => x.id !== id))

    const { error: err } = await supabase
      .from(table).delete().eq('id', id).eq('user_id', user.id)

    if (err) {
      setError(err.message)
      if (backup) setData(d => [...d, backup])
    }
  }, [user, table, data])

  return { data, loading, error, add, update, remove, setData, refetch: fetch }
}
