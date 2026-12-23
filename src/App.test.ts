import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import App from './App.vue'
import {
  deleteNote,
  fetchNotes,
  setFavorite,
  setNoteTags,
  updateNote,
} from './api/notes'
import { createTag, fetchTags } from './api/tags'

jest.mock('./api/notes', () => ({
  createNote: jest.fn(),
  deleteNote: jest.fn(),
  fetchNotes: jest.fn(),
  setFavorite: jest.fn(),
  setNoteTags: jest.fn(),
  updateNote: jest.fn(),
}))

jest.mock('./api/tags', () => ({
  createTag: jest.fn(),
  deleteTag: jest.fn(),
  fetchTags: jest.fn(),
  updateTag: jest.fn(),
}))

const deleteNoteMock = jest.mocked(deleteNote)
const fetchNotesMock = jest.mocked(fetchNotes)
const setFavoriteMock = jest.mocked(setFavorite)
const setNoteTagsMock = jest.mocked(setNoteTags)
const updateNoteMock = jest.mocked(updateNote)
const createTagMock = jest.mocked(createTag)
const fetchTagsMock = jest.mocked(fetchTags)

const uni = { id: 10, name: 'Uni', color: '#2563eb' }
const arbeit = { id: 11, name: 'Arbeit', color: '#dc2626' }

enableAutoUnmount(afterEach)

beforeEach(() => {
  jest.resetAllMocks()
  localStorage.clear()
  localStorage.setItem('sort', 'oldest')
  document.documentElement.removeAttribute('data-theme')

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: jest.fn().mockReturnValue({ matches: false }),
  })

  fetchTagsMock.mockResolvedValue([uni, arbeit])
  fetchNotesMock.mockResolvedValue([
    {
      id: 1,
      title: 'Erste Testnotiz',
      transcript: 'Text 1',
      createdAt: '2026-10-10T10:00:00Z',
      updatedAt: null,
      favorite: false,
      tags: [uni],
    },
    {
      id: 2,
      title: 'Zweite Testnotiz',
      transcript: 'Text 2',
      createdAt: '2026-10-10T11:00:00Z',
      updatedAt: null,
      favorite: true,
      tags: [],
    },
  ])
})

test('entfernt nach erfolgreichem Löschen nur die ausgewählte Notiz', async () => {
  deleteNoteMock.mockResolvedValue(undefined)
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.delete-button').trigger('click')
  await flushPromises()

  expect(deleteNoteMock).toHaveBeenCalledWith(1)
  expect(wrapper.text()).not.toContain('Erste Testnotiz')
  expect(wrapper.text()).toContain('Zweite Testnotiz')
})

test('behält die Notiz und zeigt einen Hinweis bei einem Löschfehler', async () => {
  deleteNoteMock.mockRejectedValue(new Error('Serverfehler'))
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.delete-button').trigger('click')
  await flushPromises()

  expect(wrapper.text()).toContain('Erste Testnotiz')
  expect(wrapper.get('[role="alert"]').text()).toContain(
    'konnte nicht gelöscht werden',
  )
})

test('schaltet zwischen Hell und Dunkel um und speichert die Auswahl', async () => {
  const wrapper = mount(App)
  await flushPromises()
  const button = wrapper.get('.theme-toggle')

  expect(document.documentElement.dataset.theme).toBe('light')

  await button.trigger('click')
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('theme')).toBe('dark')

  await button.trigger('click')
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(localStorage.getItem('theme')).toBe('light')
})

test('übernimmt beim Start den gespeicherten Darkmode', async () => {
  localStorage.setItem('theme', 'dark')
  const wrapper = mount(App)
  await flushPromises()

  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(wrapper.get('.theme-toggle').attributes('aria-label')).toBe(
    'Hellmodus aktivieren',
  )
})

test('markiert eine Notiz über den Stern als Favorit', async () => {
  setFavoriteMock.mockResolvedValue({
    id: 1,
    title: 'Erste Testnotiz',
    transcript: 'Text 1',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: null,
    favorite: true,
    tags: [uni],
  })
  const wrapper = mount(App)
  await flushPromises()
  const star = wrapper.get('.favorite-button')
  expect(star.attributes('aria-pressed')).toBe('false')

  await star.trigger('click')
  await flushPromises()

  expect(setFavoriteMock).toHaveBeenCalledWith(1, true)
  expect(star.attributes('aria-pressed')).toBe('true')
})

test('lässt den Stern unverändert und zeigt einen Hinweis bei einem Fehler', async () => {
  setFavoriteMock.mockRejectedValue(new Error('Serverfehler'))
  const wrapper = mount(App)
  await flushPromises()
  const star = wrapper.get('.favorite-button')

  await star.trigger('click')
  await flushPromises()

  expect(star.attributes('aria-pressed')).toBe('false')
  expect(wrapper.get('[role="alert"]').text()).toContain(
    'Favorit konnte nicht gespeichert werden',
  )
})

test('zeigt über die Favoriten-Kachel nur Favoriten an', async () => {
  const wrapper = mount(App)
  await flushPromises()
  const tile = wrapper.get('.favorites-tile')
  expect(tile.text()).toContain('1')

  await tile.trigger('click')
  expect(wrapper.text()).not.toContain('Erste Testnotiz')
  expect(wrapper.text()).toContain('Zweite Testnotiz')

  await tile.trigger('click')
  expect(wrapper.text()).toContain('Erste Testnotiz')
})

test('erklärt die leere Favoriten-Ansicht', async () => {
  fetchNotesMock.mockResolvedValue([])
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.favorites-tile').trigger('click')

  expect(wrapper.text()).toContain('Noch keine Favoriten')
})

test('filtert die Notizen nach einem Tag', async () => {
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.tags-tile').trigger('click')
  await wrapper.get('[data-filter-tag="10"]').trigger('click')
  expect(wrapper.text()).toContain('Erste Testnotiz')
  expect(wrapper.text()).not.toContain('Zweite Testnotiz')

  await wrapper.get('[data-filter-tag="10"]').trigger('click')
  expect(wrapper.text()).toContain('Zweite Testnotiz')
})

test('gibt einer Notiz einen weiteren Tag', async () => {
  setNoteTagsMock.mockResolvedValue({
    id: 1,
    title: 'Erste Testnotiz',
    transcript: 'Text 1',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: null,
    favorite: false,
    tags: [arbeit, uni],
  })
  const wrapper = mount(App)
  await flushPromises()
  await wrapper.get('.hashtag-button').trigger('click')
  const option = wrapper.get('.note-card [data-assign-tag="11"]')
  expect(option.attributes('aria-pressed')).toBe('false')

  await option.trigger('click')
  await flushPromises()

  expect(setNoteTagsMock).toHaveBeenCalledWith(1, [10, 11])
  expect(option.attributes('aria-pressed')).toBe('true')
})

test('zeigt die Notizen auch dann, wenn die Tags nicht laden', async () => {
  fetchTagsMock.mockRejectedValue(new Error('Serverfehler'))
  const wrapper = mount(App)
  await flushPromises()

  expect(wrapper.text()).toContain('Erste Testnotiz')
  expect(wrapper.get('[role="alert"]').text()).toContain('Tags')
})

test('legt einen neuen Tag direkt an der Notiz an und weist ihn zu', async () => {
  const privat = { id: 12, name: 'Privat', color: '#16a34a' }
  createTagMock.mockResolvedValue(privat)
  setNoteTagsMock.mockResolvedValue({
    id: 1,
    title: 'Erste Testnotiz',
    transcript: 'Text 1',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: null,
    favorite: false,
    tags: [privat, uni],
  })
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.hashtag-button').trigger('click')
  await wrapper.get('.picker-search').setValue('Privat')
  await wrapper.get('.create-option').trigger('click')
  await flushPromises()

  expect(createTagMock).toHaveBeenCalledWith('Privat', expect.any(String))
  expect(setNoteTagsMock).toHaveBeenCalledWith(1, [10, 12])
  expect(wrapper.get('.note-tags').text()).toContain('Privat')
  expect(wrapper.get('.tags-tile').text()).toContain('3')
})

test('hebt die Tags-Kachel hervor, solange nach einem Tag gefiltert wird', async () => {
  const wrapper = mount(App)
  await flushPromises()
  const tile = wrapper.get('.tags-tile')
  expect(tile.classes()).not.toContain('active')

  await tile.trigger('click')
  await wrapper.get('[data-filter-tag="10"]').trigger('click')
  await tile.trigger('click')

  expect(tile.classes()).toContain('active')
})

test('durchsucht Überschrift und Text der Notizen', async () => {
  const wrapper = mount(App)
  await flushPromises()
  const search = wrapper.get('.note-search')

  await search.setValue('zweite')
  expect(wrapper.findAll('.note-card')).toHaveLength(1)
  expect(wrapper.get('mark').text()).toBe('Zweite')

  await search.setValue('text 1')
  expect(wrapper.findAll('.note-card')).toHaveLength(1)
  expect(wrapper.text()).toContain('Erste Testnotiz')

  await search.setValue('')
  expect(wrapper.findAll('.note-card')).toHaveLength(2)
})

test('verbindet die Suche mit dem Favoriten-Filter und meldet leere Ergebnisse', async () => {
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.favorites-tile').trigger('click')
  await wrapper.get('.note-search').setValue('erste')

  expect(wrapper.findAll('.note-card')).toHaveLength(0)
  expect(wrapper.text()).toContain('Keine passenden Notizen gefunden')
})

function titles(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll('.note-card h3').map((title) => title.text())
}

test('zeigt ohne gespeicherte Auswahl die neuesten Notizen zuerst', async () => {
  localStorage.removeItem('sort')
  const wrapper = mount(App)
  await flushPromises()

  expect(titles(wrapper)).toEqual(['Zweite Testnotiz', 'Erste Testnotiz'])
})

test('sortiert über die Auswahl und merkt sie sich', async () => {
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.note-sort').setValue('title-desc')

  expect(titles(wrapper)).toEqual(['Zweite Testnotiz', 'Erste Testnotiz'])
  expect(localStorage.getItem('sort')).toBe('title-desc')
})

test('bearbeitet eine Notiz über den Stift', async () => {
  updateNoteMock.mockResolvedValue({
    id: 1,
    title: 'Geändert',
    transcript: 'Neuer Text',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: '2026-10-11T10:00:00Z',
    favorite: false,
    tags: [uni],
  })
  const wrapper = mount(App)
  await flushPromises()

  await wrapper.get('.edit-button').trigger('click')
  await wrapper.get('.edit-title').setValue('Geändert')
  await wrapper.get('.edit-text').setValue('Neuer Text')
  await wrapper.get('.note-editor').trigger('submit')
  await flushPromises()

  expect(updateNoteMock).toHaveBeenCalledWith(1, 'Geändert', 'Neuer Text')
  expect(wrapper.find('.note-editor').exists()).toBe(false)
  expect(titles(wrapper)).toEqual(['Geändert', 'Zweite Testnotiz'])
  expect(wrapper.text()).toContain('bearbeitet am 11.10.2026')
})
