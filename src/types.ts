export interface Note {
  id: number
  title: string
  transcript: string
  /** ISO-8601-Zeitstempel, z. B. "2026-10-10T14:30:00Z" — so liefert das Backend ihn */
  createdAt: string
  favorite: boolean
}
