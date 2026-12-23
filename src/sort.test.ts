import { sortNotes } from './sort'
import type { Note } from './types'

function note(id: number, title: string, extra: Partial<Note> = {}): Note {
  return {
    id,
    title,
    transcript: 'Text',
    createdAt: `2026-10-0${id}T10:00:00Z`,
    updatedAt: null,
    favorite: false,
    tags: [],
    ...extra,
  }
}

const notes = [
  note(2, 'zebra'),
  note(1, 'Äpfel', { updatedAt: '2026-11-01T10:00:00Z' }),
  note(3, 'Notiz 10', { favorite: true }),
  note(4, 'Notiz 9'),
]

function order(key: Parameters<typeof sortNotes>[1]) {
  return sortNotes(notes, key).map((sorted) => sorted.id)
}

test('sortiert nach Erstellungsdatum', () => {
  expect(order('newest')).toEqual([4, 3, 2, 1])
  expect(order('oldest')).toEqual([1, 2, 3, 4])
})

test('sortiert alphabetisch mit Umlauten und Zahlen', () => {
  expect(order('title-asc')).toEqual([1, 4, 3, 2])
  expect(order('title-desc')).toEqual([2, 3, 4, 1])
})

test('sortiert nach letzter Bearbeitung, sonst nach Erstellung', () => {
  expect(order('edited')).toEqual([1, 4, 3, 2])
})

test('zeigt Favoriten zuerst und darin die neuesten', () => {
  expect(order('favorites')).toEqual([3, 4, 2, 1])
})

test('verändert die ursprüngliche Liste nicht', () => {
  sortNotes(notes, 'newest')
  expect(notes.map((original) => original.id)).toEqual([2, 1, 3, 4])
})
