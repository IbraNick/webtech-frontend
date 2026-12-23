import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import App from './App.vue'
import { deleteNote, fetchNotes, setFavorite } from './api/notes'

jest.mock('./api/notes', () => ({
  createNote: jest.fn(),
  deleteNote: jest.fn(),
  fetchNotes: jest.fn(),
  setFavorite: jest.fn(),
}))

const deleteNoteMock = jest.mocked(deleteNote)
const fetchNotesMock = jest.mocked(fetchNotes)
const setFavoriteMock = jest.mocked(setFavorite)

enableAutoUnmount(afterEach)

beforeEach(() => {
  jest.resetAllMocks()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: jest.fn().mockReturnValue({ matches: false }),
  })

  fetchNotesMock.mockResolvedValue([
    {
      id: 1,
      title: 'Erste Testnotiz',
      transcript: 'Text 1',
      createdAt: '2026-10-10T10:00:00Z',
      favorite: false,
    },
    {
      id: 2,
      title: 'Zweite Testnotiz',
      transcript: 'Text 2',
      createdAt: '2026-10-10T11:00:00Z',
      favorite: true,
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
    favorite: true,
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
