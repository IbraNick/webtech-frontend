import { mount } from '@vue/test-utils'
import NoteList from './NoteList.vue'
import type { Note } from '../types'

jest.mock('../api/notes', () => ({ updateNote: jest.fn() }))

const testNotes: Note[] = [
  {
    id: 1,
    title: 'Erste Testnotiz',
    transcript: 'Kurzer Text.',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: null,
    favorite: false,
    tags: [],
  },
  {
    id: 2,
    title: 'Zweite Testnotiz',
    transcript: 'Noch ein Text.',
    createdAt: '2026-10-11T11:00:00Z',
    updatedAt: null,
    favorite: false,
    tags: [],
  },
  {
    id: 3,
    title: 'Dritte Testnotiz',
    transcript: 'Und ein dritter Text.',
    createdAt: '2026-10-12T12:00:00Z',
    updatedAt: null,
    favorite: false,
    tags: [],
  },
]

test('renders one card per note', () => {
  const wrapper = mount(NoteList, {
    props: { notes: testNotes, deletingIds: [], tags: [], savingTagsIds: [], searchQuery: '' },
  })

  expect(wrapper.findAll('.note-card')).toHaveLength(3)
})

test('every card shows title, date and text preview', () => {
  const wrapper = mount(NoteList, {
    props: { notes: testNotes, deletingIds: [], tags: [], savingTagsIds: [], searchQuery: '' },
  })

  expect(wrapper.text()).toContain('Erste Testnotiz')
  expect(wrapper.text()).toContain('10.10.2026')
  expect(wrapper.text()).toContain('Kurzer Text.')
  expect(wrapper.text()).toContain('Zweite Testnotiz')
  expect(wrapper.text()).toContain('11.10.2026')
  expect(wrapper.text()).toContain('Noch ein Text.')
  expect(wrapper.text()).toContain('Dritte Testnotiz')
  expect(wrapper.text()).toContain('12.10.2026')
})

test('renders no cards when the list is empty', () => {
  const wrapper = mount(NoteList, {
    props: { notes: [], deletingIds: [], tags: [], savingTagsIds: [], searchQuery: '' },
  })

  expect(wrapper.findAll('.note-card')).toHaveLength(0)
})

test('truncates transcripts longer than 120 characters', () => {
  const longNote: Note = {
    id: 1,
    title: 'Lange Notiz',
    transcript: 'A'.repeat(150),
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: null,
    favorite: false,
    tags: [],
  }

  const wrapper = mount(NoteList, {
    props: { notes: [longNote], deletingIds: [], tags: [], savingTagsIds: [], searchQuery: '' },
  })

  expect(wrapper.get('.note-card p').text()).toBe('A'.repeat(120) + '…')
})