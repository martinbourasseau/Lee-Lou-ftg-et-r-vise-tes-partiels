import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Item, Msg } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const sb: SupabaseClient | null = url && key ? createClient(url, key) : null

export const isShared = !!sb

// Local fallback: same browser only (tabs sync through BroadcastChannel).
const LS_ITEMS = 'll:items'
const LS_MSGS = 'll:msgs'
const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ll-sync') : null

function readLS<T>(k: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(k) || '[]') as T[]
  } catch {
    return []
  }
}
function writeLS<T>(k: string, v: T[]) {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* storage full or blocked */
  }
  bc?.postMessage(k)
}

const upsert = <T extends { id: string }>(list: T[], row: T) => {
  const i = list.findIndex((r) => r.id === row.id)
  if (i === -1) return [...list, row]
  const next = list.slice()
  next[i] = row
  return next
}

export function useStore(onIncoming: (m: Msg) => void) {
  const [items, setItems] = useState<Item[]>(() => (sb ? [] : readLS<Item>(LS_ITEMS)))
  const [msgs, setMsgs] = useState<Msg[]>(() => (sb ? [] : readLS<Msg>(LS_MSGS)))
  const [ready, setReady] = useState(!sb)
  const incoming = useRef(onIncoming)
  incoming.current = onIncoming

  useEffect(() => {
    if (!sb) {
      const onSync = (e: MessageEvent<string>) => {
        if (e.data === LS_ITEMS) setItems(readLS<Item>(LS_ITEMS))
        if (e.data === LS_MSGS) {
          const next = readLS<Msg>(LS_MSGS)
          setMsgs((prev) => {
            next.filter((m) => !prev.some((p) => p.id === m.id)).forEach((m) => incoming.current(m))
            return next
          })
        }
      }
      bc?.addEventListener('message', onSync)
      return () => bc?.removeEventListener('message', onSync)
    }
    const client = sb
    let alive = true
    ;(async () => {
      const [i, m] = await Promise.all([
        client.from('items').select('*').order('created_at'),
        client.from('messages').select('*').order('created_at', { ascending: false }).limit(200),
      ])
      if (!alive) return
      if (i.error || m.error) console.error('Supabase load failed', i.error ?? m.error)
      if (i.data) setItems(i.data as Item[])
      if (m.data) setMsgs((m.data as Msg[]).reverse())
      setReady(true)
    })()
    const ch = client
      .channel('ll-db')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (p) => {
        if (p.eventType === 'DELETE') setItems((l) => l.filter((r) => r.id !== (p.old as Item).id))
        else setItems((l) => upsert(l, p.new as Item))
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (p) => {
        const m = p.new as Msg
        setMsgs((l) => (l.some((r) => r.id === m.id) ? l : [...l, m]))
        incoming.current(m)
      })
      .subscribe()
    return () => {
      alive = false
      client.removeChannel(ch)
    }
  }, [])

  const saveItem = useCallback(async (row: Item) => {
    setItems((l) => {
      const next = upsert(l, row)
      if (!sb) writeLS(LS_ITEMS, next)
      return next
    })
    if (sb) await sb.from('items').upsert(row)
  }, [])

  const removeItem = useCallback(async (id: string) => {
    setItems((l) => {
      const next = l.filter((r) => r.id !== id)
      if (!sb) writeLS(LS_ITEMS, next)
      return next
    })
    if (sb) await sb.from('items').delete().eq('id', id)
  }, [])

  const send = useCallback(async (m: Msg) => {
    setMsgs((l) => {
      const next = [...l, m]
      if (!sb) writeLS(LS_MSGS, next)
      return next
    })
    if (sb) await sb.from('messages').insert(m)
  }, [])

  return { items, msgs, ready, saveItem, removeItem, send }
}
