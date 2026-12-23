import type { Tag } from '../types'
import { API_URL } from './config'

async function sendTag(
  url: string,
  method: 'POST' | 'PUT',
  name: string,
  color: string,
): Promise<Tag> {
  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, color }),
  })

  if (!response.ok) {
    throw new Error(`Tag speichern fehlgeschlagen (Status ${response.status}).`)
  }

  return response.json() as Promise<Tag>
}

export async function fetchTags(): Promise<Tag[]> {
  const response = await fetch(`${API_URL}/api/tags`)

  if (!response.ok) {
    throw new Error(`Tags laden fehlgeschlagen (Status ${response.status}).`)
  }

  return response.json() as Promise<Tag[]>
}

export function createTag(name: string, color: string): Promise<Tag> {
  return sendTag(`${API_URL}/api/tags`, 'POST', name, color)
}

export function updateTag(
  id: number,
  name: string,
  color: string,
): Promise<Tag> {
  return sendTag(`${API_URL}/api/tags/${id}`, 'PUT', name, color)
}

export async function deleteTag(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/api/tags/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(`Tag löschen fehlgeschlagen (Status ${response.status}).`)
  }
}
