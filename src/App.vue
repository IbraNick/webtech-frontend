<script setup lang="ts">
import { computed, onMounted, ref, watchEffect } from 'vue'
import NoteList from './components/NoteList.vue'
import type { Note } from './types'
import { createNote, deleteNote, fetchNotes, setFavorite } from './api/notes'

const notes = ref<Note[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const title = ref('')
const transcript = ref('')
const deletingIds = ref<number[]>([])
const deleteError = ref('')
const favoriteError = ref('')
const showOnlyFavorites = ref(false)

const favoriteCount = computed(
  () => notes.value.filter((note) => note.favorite).length,
)
const visibleNotes = computed(() =>
  showOnlyFavorites.value
    ? notes.value.filter((note) => note.favorite)
    : notes.value,
)

const savedTheme = localStorage.getItem('theme')
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
  ? 'dark'
  : 'light'

const theme = ref(
  savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : systemTheme
)

watchEffect(() => {
  document.documentElement.dataset.theme = theme.value
})

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  localStorage.setItem('theme', theme.value)
}

onMounted(async () => {
  try {
    notes.value = await fetchNotes()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
  } finally {
    loading.value = false
  }
})

async function handleCreateNote() {
  try {
    error.value = null

    const newNote = await createNote(title.value, transcript.value)
    notes.value.push(newNote)

    title.value = ''
    transcript.value = ''
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
  }
}

async function handleDeleteNote(id: number) {
  if (deletingIds.value.includes(id)) {
    return
  }

  deleteError.value = ''
  deletingIds.value.push(id)

  try {
    await deleteNote(id)
    notes.value = notes.value.filter((note) => note.id !== id)
  } catch {
    deleteError.value = 'Die Notiz konnte nicht gelöscht werden. Versuche es erneut.'
  } finally {
    deletingIds.value = deletingIds.value.filter((deletingId) => deletingId !== id)
  }
}

async function handleToggleFavorite(note: Note) {
  favoriteError.value = ''

  try {
    const updated = await setFavorite(note.id, !note.favorite)
    notes.value = notes.value.map((existing) =>
      existing.id === updated.id ? updated : existing,
    )
  } catch {
    favoriteError.value =
      'Der Favorit konnte nicht gespeichert werden. Versuche es erneut.'
  }
}
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="theme === 'light' ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren'"
    @click="toggleTheme"
  >
    <span aria-hidden="true">{{ theme === 'light' ? '☾' : '☀' }}</span>
  </button>

  <h1>EchoMind</h1>
  <p>Sprachnotizen – lokal transkribiert, einfach verwaltet.</p>

  <input v-model="title" placeholder="Titel eingeben" />
  <input v-model="transcript" placeholder="Transkript" />
  <button @click="handleCreateNote()">Hinzufügen</button>

  <div class="tiles">
    <button
      type="button"
      class="tile favorites-tile"
      :aria-pressed="showOnlyFavorites"
      @click="showOnlyFavorites = !showOnlyFavorites"
    >
      <span class="tile-title">★ Favoriten</span>
      <span class="tile-count">{{ favoriteCount }}</span>
    </button>
  </div>

  <p v-if="loading">Loading notes...</p>
  <p v-else-if="error">{{ error }}</p>
  <p v-else-if="showOnlyFavorites && favoriteCount === 0">
    Noch keine Favoriten. Klicke bei einer Notiz auf den Stern.
  </p>
  <NoteList
    v-else
    :notes="visibleNotes"
    :deleting-ids="deletingIds"
    @delete-note="handleDeleteNote"
    @toggle-favorite="handleToggleFavorite"
  />
  <p v-if="deleteError" role="alert">{{ deleteError }}</p>
  <p v-if="favoriteError" role="alert">{{ favoriteError }}</p>
</template>