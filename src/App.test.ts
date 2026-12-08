import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import App from './App.vue'
import { deleteNote, fetchNotes } from './api/notes'

jest.mock('./api/notes', () => ({
  createNote: jest.fn(),
  deleteNote: jest.fn(),
  fetchNotes: jest.fn(),
}))

const deleteNoteMock = jest.mocked(deleteNote)
const fetchNotesMock = jest.mocked(fetchNotes)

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
    },
    {
      id: 2,
      title: 'Zweite Testnotiz',
      transcript: 'Text 2',
      createdAt: '2026-10-10T11:00:00Z',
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
