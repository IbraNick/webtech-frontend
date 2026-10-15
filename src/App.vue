<script setup lang="ts">
import { onMounted, ref } from 'vue'
import NoteList from './components/NoteList.vue'
import { fetchNotes } from './api/notes'
import type { Note } from './types'

const notes = ref<Note[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    notes.value = await fetchNotes()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <h1>EchoMind</h1>
  <p>Sprachnotizen – lokal transkribiert, einfach verwaltet.</p>

  <p v-if="loading">Loading notes...</p>
  <p v-else-if="error">{{ error }}</p>
  <NoteList v-else :notes="notes" />
</template>
