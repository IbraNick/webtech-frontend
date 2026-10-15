import type { Note } from '../types'

export const sampleNotes: Note[] = [
  {
    id: 1,
    title: 'Einkaufsliste',
    transcript: 'Milch, Brot, Kaffee und Nudeln nicht vergessen.',
    createdAt: '2026-10-10T14:30:00Z',
  },
  {
    id: 2,
    title: 'Webtech-Ideen',
    transcript:
      'Die Spracherkennung läuft lokal im Browser, das Audio verlässt das Gerät nie.',
    createdAt: '2026-10-11T09:15:00Z',
  },
  {
    id: 3,
    title: 'Lecture summary',
    transcript:
      'The professor explained REST basics: resources, verbs and status codes.',
    createdAt: '2026-10-12T16:45:00Z',
  },
]
