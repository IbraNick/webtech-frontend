<script setup lang="ts">
import { onMounted, ref } from 'vue'
import NoteList from './components/NoteList.vue'
import { fetchNotes } from './api/notes'
import { createNote } from './api/notes'
import type { Note } from './types'

const notes = ref<Note[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const title = ref('')
const transcript = ref('')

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

    const newNote = await createNote(
      title.value,
      transcript.value
    )

    // Neue Note zur Liste hinzufügen
    notes.value.push(newNote)

    // Eingabefelder leeren
    title.value = ''
    transcript.value = ''

  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
  }
}

</script>

<template>
  <h1>EchoMind</h1>
  <p>Sprachnotizen – lokal transkribiert, einfach verwaltet.</p>

  <input
    v-model="title"
    placeholder="Titel eingeben"
  />
    <input
    v-model="transcript"
    placeholder="Transkript"
  />
  <button @click="handleCreateNote()">
    Hinzufügen
  </button>

  <p v-if="loading">Loading notes...</p>
  <p v-else-if="error">{{ error }}</p>
  <NoteList v-else :notes="notes" />
</template>
