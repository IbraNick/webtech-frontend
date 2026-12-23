import type { Note } from '../types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export async function fetchNotes(): Promise<Note[]> {
  const response = await fetch(`${API_URL}/api/notes`)

  if (!response.ok) {
    throw new Error(`Server answered with status ${response.status}`)
  }

  return response.json() as Promise<Note[]>
}



export async function createNote(title: string, transcript: string): Promise<Note> {
  const response = await fetch(`${API_URL}/api/notes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: title,
      transcript: transcript,
    }),
  })

  if (!response.ok) {
    throw new Error(`Server answered with status ${response.status}`)
  }

  return response.json() as Promise<Note>
}

export async function deleteNote(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/api/notes/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(`Löschen fehlgeschlagen (Status ${response.status}).`)
  }
}

export async function setFavorite(id: number, favorite: boolean): Promise<Note> {
  const response = await fetch(`${API_URL}/api/notes/${id}/favorite`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ favorite }),
  })

  if (!response.ok) {
    throw new Error(`Favorit speichern fehlgeschlagen (Status ${response.status}).`)
  }

  return response.json() as Promise<Note>
}
