import type { Note } from '../types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export async function fetchNotes(): Promise<Note[]> {
  const response = await fetch(`${API_URL}/api/notes`)

  if (!response.ok) {
    throw new Error('Server answered with status ${response.status}')
  }

  return response.json() as Promise<Note[]>
}
