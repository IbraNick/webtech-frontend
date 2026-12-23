import type { Note } from './types'

const PREVIEW_LENGTH = 120

export interface TextPart {
  text: string
  match: boolean
}

function searchWords(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean)
}

/** Findet jedes Suchwort, Sonderzeichen wie "(" gelten dabei als normaler Text */
function searchPattern(query: string): RegExp | null {
  const words = searchWords(query).map((word) =>
    word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  )
  return words.length > 0 ? new RegExp(`(${words.join('|')})`, 'gi') : null
}

/** Alle Suchwörter müssen in der Überschrift oder im Text vorkommen */
export function matchesSearch(note: Note, query: string): boolean {
  const content = `${note.title}\n${note.transcript}`.toLowerCase()
  return searchWords(query).every((word) => content.includes(word))
}

/** Zerlegt den Text, damit die Fundstellen markiert werden können */
export function highlight(text: string, query: string): TextPart[] {
  const pattern = searchPattern(query)
  if (!pattern) {
    return [{ text, match: false }]
  }

  // split mit Klammer im Muster: Jeder zweite Teil ist eine Fundstelle
  return text
    .split(pattern)
    .map((part, index) => ({ text: part, match: index % 2 === 1 }))
    .filter((part) => part.text !== '')
}

/** Kürzt lange Texte und zeigt dabei die Umgebung der ersten Fundstelle */
export function previewText(text: string, query: string): string {
  if (text.length <= PREVIEW_LENGTH) {
    return text
  }

  const pattern = searchPattern(query)
  const position = pattern ? text.search(pattern) : -1
  const start =
    position < PREVIEW_LENGTH / 2
      ? 0
      : Math.min(position - 40, text.length - PREVIEW_LENGTH)
  const end = start + PREVIEW_LENGTH

  return (
    (start > 0 ? '…' : '') +
    text.slice(start, end) +
    (end < text.length ? '…' : '')
  )
}
