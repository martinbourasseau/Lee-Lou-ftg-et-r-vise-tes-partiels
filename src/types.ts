export type Person = 'leelou' | 'martin'

export type ItemKind = 'cours' | 'annale' | 'todo'

export interface Item {
  id: string
  owner: Person
  day: string // YYYY-MM-DD
  kind: ItemKind
  title: string
  minutes: number | null
  time: string | null // HH:MM
  done: boolean
  created_at: string
}

export type MsgKind = 'message' | 'cafe' | 'sos' | 'coeur'

export interface Msg {
  id: string
  sender: Person
  kind: MsgKind
  body: string
  created_at: string
}

export const NAMES: Record<Person, string> = { leelou: 'Lee-Lou', martin: 'Martin' }

export const other = (p: Person): Person => (p === 'leelou' ? 'martin' : 'leelou')

// Revision runs from tomorrow (9 Dec) to the exams on 14 and 15 Dec 2026.
export const DAYS = ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15']
export const EXAM_DAYS = ['2026-12-14', '2026-12-15']
export const EXAM_START = new Date('2026-12-14T08:00:00+01:00')
