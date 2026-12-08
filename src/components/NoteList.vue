<script setup lang="ts">
import type { Note } from '../types'

const props = defineProps<{
  notes: Note[]
  deletingIds: number[]
}>()

const emit = defineEmits<{
  'delete-note': [id: number]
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
  <TransitionGroup name="note" tag="ul" class="note-list">
    <li v-for="note in props.notes" :key="note.id" class="note-row">
      <div class="note-card">
        <h3>{{ note.title }}</h3>
        <time :datetime="note.createdAt">{{ formatDate(note.createdAt) }}</time>
        <p>{{ preview(note.transcript) }}</p>

        <button
          type="button"
          class="delete-button"
          :aria-label="`Notiz „${note.title}“ löschen`"
          :disabled="props.deletingIds.includes(note.id)"
          @click="emit('delete-note', note.id)"
        >
          <span class="trash-icon" aria-hidden="true"></span>
        </button>
      </div>
    </li>
  </TransitionGroup>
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
  position: relative;
  background: var(--bg);
  padding-right: 60px;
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
.note-row {
  overflow: hidden;
  border-radius: 8px;
}

.delete-button {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

.delete-button:hover,
.delete-button:focus-visible {
  color: #b91c1c;
  background: #fee2e2;
}

.delete-button:disabled {
  opacity: 0.5;
  cursor: wait;
}

.trash-icon {
  position: relative;
  box-sizing: border-box;
  width: 12px;
  height: 13px;
  margin-top: 5px;
  border: 2px solid currentColor;
  border-top: 0;
  border-radius: 0 0 3px 3px;
}

.trash-icon::before,
.trash-icon::after {
  content: '';
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  background: currentColor;
}

.trash-icon::before {
  top: -3px;
  width: 16px;
  height: 2px;
}

.trash-icon::after {
  top: -6px;
  width: 6px;
  height: 3px;
  border-radius: 2px 2px 0 0;
}

.note-leave-active {
  background: #b91c1c;
  transition: opacity 240ms ease;
}

.note-leave-active .note-card {
  transition: transform 240ms ease;
}

.note-leave-to {
  opacity: 0;
}

.note-leave-to .note-card {
  transform: translateX(100%);
}

@media (prefers-reduced-motion: reduce) {
  .note-leave-active,
  .note-leave-active .note-card {
    transition: none;
  }
}
</style>
