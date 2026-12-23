import { highlight, matchesSearch, previewText } from './search'

const note = {
  id: 1,
  title: 'Vorlesung WebTech',
  transcript: 'Heute ging es um Schnittstellen (REST) und Übungen.',
  createdAt: '2026-10-10T10:00:00Z',
  updatedAt: null,
  favorite: false,
  tags: [],
}

test('findet Wörter in der Überschrift und im Text', () => {
  expect(matchesSearch(note, 'webtech')).toBe(true)
  expect(matchesSearch(note, 'SCHNITT')).toBe(true)
  expect(matchesSearch(note, 'übungen')).toBe(true)
  expect(matchesSearch(note, 'Einkauf')).toBe(false)
})

test('verlangt bei mehreren Wörtern alle, egal wo sie stehen', () => {
  expect(matchesSearch(note, 'rest vorlesung')).toBe(true)
  expect(matchesSearch(note, 'rest einkauf')).toBe(false)
})

test('findet bei leerer Suche alles', () => {
  expect(matchesSearch(note, '   ')).toBe(true)
})

test('markiert alle Fundstellen und behandelt Sonderzeichen als Text', () => {
  expect(highlight('Rest und REST', 'rest')).toEqual([
    { text: 'Rest', match: true },
    { text: ' und ', match: false },
    { text: 'REST', match: true },
  ])
  expect(highlight('(REST)', '(')).toEqual([
    { text: '(', match: true },
    { text: 'REST)', match: false },
  ])
  expect(highlight('Text', '')).toEqual([{ text: 'Text', match: false }])
})

test('zeigt bei langen Texten den Ausschnitt mit der Fundstelle', () => {
  const longText = 'A '.repeat(200) + 'Klausur ' + 'B '.repeat(200)

  expect(previewText(longText, '')).toBe(longText.slice(0, 120) + '…')

  const excerpt = previewText(longText, 'klausur')
  expect(excerpt).toContain('Klausur')
  expect(excerpt.startsWith('…')).toBe(true)
  expect(excerpt.endsWith('…')).toBe(true)
  expect(excerpt.length).toBeLessThanOrEqual(122)
})
