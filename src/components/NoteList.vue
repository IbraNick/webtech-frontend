<script setup lang="ts">
import type { Note, Tag } from '../types'

const props = defineProps<{
  notes: Note[]
  deletingIds: number[]
  tags: Tag[]
  savingTagsIds: number[]
}>()

const emit = defineEmits<{
  'delete-note': [id: number]
  'toggle-favorite': [note: Note]
  'toggle-tag': [note: Note, tagId: number]
}>()

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function hasTag(note: Note, tagId: number): boolean {
  return note.tags.some((tag) => tag.id === tagId)
}

function preview(text: string): string {
  return text.length > 120 ? text.slice(0, 120) + '…' : text
}
</script>

<template>
  <TransitionGroup name="note" tag="ul" class="note-list">
    <li
      v-for="note in props.notes"
      :key="note.id"
      class="note-row"
      :class="{ deleting: props.deletingIds.includes(note.id) }"
    >
      <div class="note-card">
        <h3>{{ note.title }}</h3>
        <time :datetime="note.createdAt">{{ formatDate(note.createdAt) }}</time>
        <p>{{ preview(note.transcript) }}</p>

        <div v-if="note.tags.length > 0" class="tag-row note-tags">
          <span
            v-for="tag in note.tags"
            :key="tag.id"
            class="tag-chip"
            :style="{ '--tag-color': tag.color }"
          >
            {{ tag.name }}
          </span>
        </div>

        <details class="tag-picker">
          <summary>Tags zuweisen</summary>
          <p v-if="props.tags.length === 0">
            Lege oben über die Kachel „Tags“ zuerst einen Tag an.
          </p>
          <div v-else class="tag-row">
            <button
              v-for="tag in props.tags"
              :key="tag.id"
              type="button"
              class="tag-chip"
              :style="{ '--tag-color': tag.color }"
              :data-assign-tag="tag.id"
              :aria-pressed="hasTag(note, tag.id)"
              :disabled="props.savingTagsIds.includes(note.id)"
              @click="emit('toggle-tag', note, tag.id)"
            >
              {{ hasTag(note, tag.id) ? '✓' : '+' }} {{ tag.name }}
            </button>
          </div>
        </details>

        <button
          type="button"
          class="favorite-button"
          :aria-label="`Notiz „${note.title}“ als Favorit markieren`"
          :aria-pressed="note.favorite"
          @click="emit('toggle-favorite', note)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"
            />
          </svg>
        </button>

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
  padding-right: 104px;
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

.note-tags,
.tag-picker {
  margin-top: 10px;
}

.tag-picker summary {
  width: fit-content;
  font-size: 0.85em;
  cursor: pointer;
}

.tag-picker .tag-row {
  margin-top: 8px;
}

.favorite-button {
  position: absolute;
  top: 8px;
  right: 52px;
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

.favorite-button svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linejoin: round;
  transition: fill 150ms ease;
}

.favorite-button:hover,
.favorite-button:focus-visible,
.favorite-button[aria-pressed='true'] {
  color: #e0a800;
}

.favorite-button[aria-pressed='true'] svg {
  fill: #fbbf24;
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

.deleting.note-leave-active {
  background: #b91c1c;
  transition: opacity 600ms ease;
}

.deleting.note-leave-active .note-card {
  transition: transform 600ms ease;
}

.deleting.note-leave-to {
  opacity: 0;
}

.deleting.note-leave-to .note-card {
  transform: translateX(100%);
}

@media (prefers-reduced-motion: reduce) {
  .deleting.note-leave-active,
  .deleting.note-leave-active .note-card {
    transition: none;
  }
}
</style>
