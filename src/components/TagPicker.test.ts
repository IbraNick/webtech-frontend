import { enableAutoUnmount, mount } from '@vue/test-utils'
import TagPicker from './TagPicker.vue'

const uni = { id: 1, name: 'Uni', color: '#2563eb' }
const arbeit = { id: 2, name: 'Arbeit', color: '#dc2626' }

enableAutoUnmount(afterEach)

function mountPicker(saving = false) {
  return mount(TagPicker, {
    attachTo: document.body,
    props: {
      noteTitle: 'Notiz',
      tags: [arbeit, uni],
      selectedIds: [1],
      saving,
    },
  })
}

test('ist erst versteckt und öffnet sich über das Hashtag', async () => {
  const wrapper = mountPicker()
  expect(wrapper.find('.picker-menu').exists()).toBe(false)

  await wrapper.get('.hashtag-button').trigger('click')

  expect(wrapper.find('.picker-menu').exists()).toBe(true)
  expect(
    wrapper.get('[data-assign-tag="1"]').attributes('aria-pressed'),
  ).toBe('true')
  expect(
    wrapper.get('[data-assign-tag="2"]').attributes('aria-pressed'),
  ).toBe('false')
})

test('sucht nach Tags und wählt den ersten Treffer mit Enter', async () => {
  const wrapper = mountPicker()
  await wrapper.get('.hashtag-button').trigger('click')

  await wrapper.get('.picker-search').setValue('arb')
  expect(wrapper.find('[data-assign-tag="1"]').exists()).toBe(false)

  await wrapper.get('form').trigger('submit')
  expect(wrapper.emitted('toggle')).toEqual([[2]])
})

test('bietet einen unbekannten Namen als neuen Tag an', async () => {
  const wrapper = mountPicker()
  await wrapper.get('.hashtag-button').trigger('click')

  await wrapper.get('.picker-search').setValue(' Privat ')
  await wrapper.get('.picker-color').setValue('#16a34a')
  await wrapper.get('.create-option').trigger('click')

  expect(wrapper.emitted('create')).toEqual([['Privat', '#16a34a']])
})

test('bietet einen vorhandenen Namen nicht noch einmal an', async () => {
  const wrapper = mountPicker()
  await wrapper.get('.hashtag-button').trigger('click')

  await wrapper.get('.picker-search').setValue('uni')

  expect(wrapper.find('.create-option').exists()).toBe(false)
})

test('schließt sich mit Escape und bei einem Klick daneben', async () => {
  const wrapper = mountPicker()
  const button = wrapper.get('.hashtag-button')

  await button.trigger('click')
  await wrapper.get('.picker-search').trigger('keydown', { key: 'Escape' })
  expect(wrapper.find('.picker-menu').exists()).toBe(false)

  await button.trigger('click')
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  await wrapper.vm.$nextTick()
  expect(wrapper.find('.picker-menu').exists()).toBe(false)
})

test('nimmt während des Speicherns nichts an', async () => {
  const wrapper = mountPicker(true)
  await wrapper.get('.hashtag-button').trigger('click')

  await wrapper.get('.picker-search').setValue('Privat')
  await wrapper.get('form').trigger('submit')

  expect(wrapper.emitted('create')).toBeUndefined()
})
