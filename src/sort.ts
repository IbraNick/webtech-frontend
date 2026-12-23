import type { Note } from './types'

export const sortOptions = [
  { key: 'newest', label: 'Neueste zuerst' },
  { key: 'oldest', label: 'Älteste zuerst' },
  { key: 'edited', label: 'Zuletzt bearbeitet' },
  { key: 'title-asc', label: 'Titel A–Z' },
  { key: 'title-desc', label: 'Titel Z–A' },
  { key: 'favorites', label: 'Favoriten zuerst' },
] as const

export type SortKey = (typeof sortOptions)[number]['key']

export function isSortKey(value: string | null): value is SortKey {
  return sortOptions.some((option) => option.key === value)
}

const created = (note: Note) => Date.parse(note.createdAt)
const edited = (note: Note) => Date.parse(note.updatedAt ?? note.createdAt)
const byNewest = (a: Note, b: Note) => created(b) - created(a)
// Sortiert Umlaute richtig ein und "Notiz 9" vor "Notiz 10"
const byTitle = (a: Note, b: Note) =>
  a.title.localeCompare(b.title, 'de', { numeric: true })

const comparators: Record<SortKey, (a: Note, b: Note) => number> = {
  newest: byNewest,
  oldest: (a, b) => created(a) - created(b),
  edited: (a, b) => edited(b) - edited(a),
  'title-asc': byTitle,
  'title-desc': (a, b) => byTitle(b, a),
  favorites: (a, b) =>
    Number(b.favorite) - Number(a.favorite) || byNewest(a, b),
}

/** Gibt eine sortierte Kopie zurück, die ursprüngliche Liste bleibt gleich */
export function sortNotes(notes: Note[], key: SortKey): Note[] {
  return [...notes].sort(comparators[key])
}
