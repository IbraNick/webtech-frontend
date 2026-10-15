<script setup lang="ts">
import type { Note } from '../types'

const props = defineProps<{
  notes: Note[]
}>()

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function preview(text: string): string {
  return text.length > 120 ? text.slice(0, 120) + '…' : text
}
</script>

<template>
  <ul class="note-list">
    <li v-for="note in props.notes" :key="note.id" class="note-card">
      <h3>{{ note.title }}</h3>
      <time :datetime="note.createdAt">{{ formatDate(note.createdAt) }}</time>
      <p>{{ preview(note.transcript) }}</p>
    </li>
  </ul>
</template>

<style scoped>
.note-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.note-card {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px 16px;
}

.note-card h3 {
  margin: 0;
  color: var(--text-h);
}

.note-card time {
  font-size: 0.85em;
  color: var(--text);
}

.note-card p {
  margin: 6px 0 0;
}
</style>
