import { flushPromises, mount } from '@vue/test-utils'
import TagPanel from './TagPanel.vue'
import { createTag, deleteTag, updateTag } from '../api/tags'

jest.mock('../api/tags', () => ({
  createTag: jest.fn(),
  deleteTag: jest.fn(),
  updateTag: jest.fn(),
}))

const createTagMock = jest.mocked(createTag)
const deleteTagMock = jest.mocked(deleteTag)
const updateTagMock = jest.mocked(updateTag)

const uni = { id: 1, name: 'Uni', color: '#2563eb' }

function mountPanel() {
  return mount(TagPanel, { props: { tags: [uni], activeTagId: null } })
}

beforeEach(() => {
  jest.resetAllMocks()
})

test('legt einen Tag mit eigenem Namen und eigener Farbe an', async () => {
  const newTag = { id: 2, name: 'Arbeit', color: '#dc2626' }
  createTagMock.mockResolvedValue(newTag)
  const wrapper = mountPanel()

  await wrapper.get('.new-tag-name').setValue('  Arbeit ')
  await wrapper.get('.new-tag-color').setValue('#dc2626')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(createTagMock).toHaveBeenCalledWith('Arbeit', '#dc2626')
  expect(wrapper.emitted('created')).toEqual([[newTag]])
  expect(
    (wrapper.get('.new-tag-name').element as HTMLInputElement).value,
  ).toBe('')
})

test('schickt bei leerem Namen oder doppeltem Absenden nichts Überflüssiges', async () => {
  createTagMock.mockReturnValue(new Promise(() => {}))
  const wrapper = mountPanel()

  await wrapper.get('form').trigger('submit')
  expect(createTagMock).not.toHaveBeenCalled()

  await wrapper.get('.new-tag-name').setValue('Arbeit')
  await wrapper.get('form').trigger('submit')
  await wrapper.get('form').trigger('submit')
  expect(createTagMock).toHaveBeenCalledTimes(1)
})

test('ändert die Farbe eines vorhandenen Tags', async () => {
  const updated = { ...uni, color: '#16a34a' }
  updateTagMock.mockResolvedValue(updated)
  const wrapper = mountPanel()

  await wrapper.get('.edit-tag-color').setValue('#16a34a')
  await flushPromises()

  expect(updateTagMock).toHaveBeenCalledWith(1, 'Uni', '#16a34a')
  expect(wrapper.emitted('updated')).toEqual([[updated]])
})

test('löscht einen Tag erst nach der Bestätigung', async () => {
  deleteTagMock.mockResolvedValue(undefined)
  const wrapper = mountPanel()

  await wrapper.get('.delete-tag').trigger('click')
  expect(deleteTagMock).not.toHaveBeenCalled()
  expect(wrapper.get('.delete-tag').text()).toBe('Wirklich löschen?')

  await wrapper.get('.delete-tag').trigger('click')
  await flushPromises()
  expect(deleteTagMock).toHaveBeenCalledWith(1)
  expect(wrapper.emitted('deleted')).toEqual([[1]])
})

test('zeigt einen Hinweis, wenn das Speichern fehlschlägt', async () => {
  createTagMock.mockRejectedValue(new Error('Serverfehler'))
  const wrapper = mountPanel()

  await wrapper.get('.new-tag-name').setValue('Arbeit')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(wrapper.get('[role="alert"]').text()).toContain('nicht gespeichert')
})
