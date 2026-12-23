export interface Tag {
  id: number
  name: string
  /** Farbe als Hex-Wert, z. B. "#2563eb" */
  color: string
}

export interface Note {
  id: number
  title: string
  transcript: string
  /** ISO-8601-Zeitstempel, z. B. "2026-10-10T14:30:00Z" — so liefert das Backend ihn */
  createdAt: string
  favorite: boolean
  tags: Tag[]
}
