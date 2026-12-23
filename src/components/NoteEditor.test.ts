import { flushPromises, mount } from '@vue/test-utils'
import NoteEditor from './NoteEditor.vue'
import { updateNote } from '../api/notes'

jest.mock('../api/notes', () => ({ updateNote: jest.fn() }))

const updateNoteMock = jest.mocked(updateNote)

const note = {
  id: 1,
  title: 'Titel',
  transcript: 'A'.repeat(500),
  createdAt: '2026-10-10T10:00:00Z',
  updatedAt: null,
  favorite: false,
  tags: [],
}

beforeEach(() => {
  jest.resetAllMocks()
})

test('zeigt den gesamten Text zum Bearbeiten', () => {
  const wrapper = mount(NoteEditor, { props: { note } })
  const text = wrapper.get('.edit-text').element as HTMLTextAreaElement

  expect(text.value).toBe(note.transcript)
})

test('speichert Titel und Text', async () => {
  const saved = { ...note, title: 'Neu', transcript: 'Neuer Text' }
  updateNoteMock.mockResolvedValue(saved)
  const wrapper = mount(NoteEditor, { props: { note } })

  await wrapper.get('.edit-title').setValue(' Neu ')
  await wrapper.get('.edit-text').setValue('Neuer Text')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(updateNoteMock).toHaveBeenCalledWith(1, 'Neu', 'Neuer Text')
  expect(wrapper.emitted('saved')).toEqual([[saved]])
})

test('speichert keinen leeren Titel', async () => {
  const wrapper = mount(NoteEditor, { props: { note } })

  await wrapper.get('.edit-title').setValue('  ')
  await wrapper.get('form').trigger('submit')

  expect(updateNoteMock).not.toHaveBeenCalled()
  expect(wrapper.get('.save-button').attributes('disabled')).toBeDefined()
})

test('behält die Eingaben bei einem Fehler', async () => {
  updateNoteMock.mockRejectedValue(new Error('Serverfehler'))
  const wrapper = mount(NoteEditor, { props: { note } })

  await wrapper.get('.edit-text').setValue('Neuer Text')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(wrapper.get('[role="alert"]').text()).toContain('nicht gespeichert')
  expect((wrapper.get('.edit-text').element as HTMLTextAreaElement).value).toBe(
    'Neuer Text',
  )
  expect(wrapper.emitted('saved')).toBeUndefined()
})

test('bricht ohne Speichern ab', async () => {
  const wrapper = mount(NoteEditor, { props: { note } })

  await wrapper.get('.edit-title').setValue('Neu')
  await wrapper.get('.cancel-button').trigger('click')

  expect(updateNoteMock).not.toHaveBeenCalled()
  expect(wrapper.emitted('cancel')).toHaveLength(1)
})
