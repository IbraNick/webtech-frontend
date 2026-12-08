<script setup lang="ts">
import { onMounted, ref, watchEffect } from 'vue'
import NoteList from './components/NoteList.vue'
import { createNote, fetchNotes } from './api/notes'
import type { Note } from './types'

const notes = ref<Note[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const title = ref('')
const transcript = ref('')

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

  <p v-if="loading">Loading notes...</p>
  <p v-else-if="error">{{ error }}</p>
  <NoteList v-else :notes="notes" />
</template>